import { spawn } from 'node:child_process'
import { mkdir, readdir, copyFile, stat, rename, writeFile, rm } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const source = path.join(root, 'src/assets')
const backup = process.env.VIDEO_BACKUP_DIR
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg'
const target = 24_000_000
if (!backup || path.resolve(backup).startsWith(path.resolve(root) + path.sep)) {
  throw new Error('Set VIDEO_BACKUP_DIR to a backup directory outside this project.')
}
async function files(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const nested = await Promise.all(entries.map(entry => entry.isDirectory()
    ? files(path.join(dir, entry.name))
    : entry.name.endsWith('.mp4') ? [path.join(dir, entry.name)] : []))
  return nested.flat().sort()
}
function run(args, allowFailure = false) {
  return new Promise((resolve, reject) => {
    const child = spawn(ffmpeg, args, { windowsHide: true })
    let log = ''
    child.stderr.on('data', chunk => { log = (log + chunk).slice(-20000) })
    child.on('error', reject)
    child.on('close', code => code === 0 || allowFailure ? resolve(log) : reject(new Error(log)))
  })
}
const report = []
const work = path.join(backup, '.encoding')
await mkdir(work, { recursive: true })
for (const file of await files(source)) {
  const relative = path.relative(source, file)
  const original = path.join(backup, relative)
  await mkdir(path.dirname(original), { recursive: true })
  try { await copyFile(file, original, 1) } catch (error) { if (error.code !== 'EEXIST') throw error }
  const before = (await stat(original)).size
  if (before <= 25 * 1024 * 1024) {
    report.push({ file: relative, originalBytes: before, optimizedBytes: (await stat(file)).size, unchanged: true })
    continue
  }
  const probe = await run(['-hide_banner', '-i', original], true)
  const match = probe.match(/Duration: (\d+):(\d+):(\d+\.\d+)/)
  if (!match) throw new Error(`Could not read duration: ${relative}`)
  const seconds = Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3])
  const bitrate = Math.floor((target * 8 * 0.97 / seconds - 160000) / 1000)
  if (bitrate < 200) throw new Error(`Video too long for this quality target: ${relative}`)
  const output = path.join(work, 'output.mp4')
  const pass = path.join(work, 'pass')
  const width = bitrate < 800 ? 480 : 720
  const height = bitrate < 800 ? 854 : 1280
  const common = ['-hide_banner', '-y', '-i', original, '-map', '0:v:0',
    '-vf', `scale=w='min(${width},iw)':h='min(${height},ih)':force_original_aspect_ratio=decrease,scale=trunc(iw/2)*2:trunc(ih/2)*2,setsar=1`,
    '-c:v', 'libx264', '-preset', 'slow', '-threads', '4', '-b:v', `${bitrate}k`,
    '-pix_fmt', 'yuv420p', '-passlogfile', pass]
  console.log(`Encoding ${relative}: ${(before / 1e6).toFixed(1)} MB, ${seconds.toFixed(1)}s, ${bitrate} kbps`)
  await run([...common, '-pass', '1', '-an', '-f', 'null', process.platform === 'win32' ? 'NUL' : '/dev/null'])
  await run([...common, '-pass', '2', '-map', '0:a:0?', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', output])
  const after = (await stat(output)).size
  if (after > target) throw new Error(`Output exceeds 24 MB: ${relative}`)
  await run(['-v', 'error', '-i', output, '-f', 'null', process.platform === 'win32' ? 'NUL' : '/dev/null'])
  await rename(output, file)
  report.push({ file: relative, seconds, originalBytes: before, optimizedBytes: after, videoKbps: bitrate })
  await writeFile(path.join(backup, 'compression-report.json'), JSON.stringify(report, null, 2))
  console.log(`OK ${(after / 1e6).toFixed(2)} MB`)
}
await writeFile(path.join(backup, 'compression-report.json'), JSON.stringify(report, null, 2))
await rm(work, { recursive: true, force: true })
console.log('Finished. Originals and report:', backup)
