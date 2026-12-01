import { createHash } from 'node:crypto'
import { spawn } from 'node:child_process'
import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const assets = path.join(root, 'src/assets')
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg'
const manifest = {}
async function scan(directory) {
  const files = []
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name)
    if (entry.isDirectory()) files.push(...await scan(file))
    else if (entry.name.endsWith('.mp4')) files.push(file)
  }
  return files.sort()
}
for (const file of await scan(assets)) {
  const source = path.relative(assets, file).split(path.sep).join('/')
  // Superseded source retained locally; it is not part of the current show.
  if (source === 'sideRock/media/booking/Man in The Box - Jump.mp4') continue
  const hash = createHash('sha256').update(await readFile(file)).digest('hex').slice(0, 16)
  const directory = path.join(root, 'public/media', hash)
  const playlist = path.join(directory, 'index.m3u8')
  await mkdir(directory, { recursive: true })
  let exists = false
  try {
    exists = (await stat(playlist)).isFile() && (await stat(path.join(directory, 'init.mp4'))).isFile()
  } catch { /* New stream. */ }
  if (!exists) {
    await new Promise((resolve, reject) => {
      const child = spawn(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', '-i', file,
        '-map', '0:v:0', '-map', '0:a:0?', '-c', 'copy', '-f', 'hls', '-hls_time', '6',
        '-hls_playlist_type', 'vod', '-hls_segment_type', 'fmp4',
        '-hls_fmp4_init_filename', 'init.mp4', '-hls_flags', 'independent_segments',
        '-hls_segment_filename', path.join(directory, 'part-%04d.m4s'), playlist], { windowsHide: true, cwd: directory })
      let log = ''
      child.stderr.on('data', chunk => { log += chunk })
      child.on('error', reject)
      child.on('close', code => code === 0 ? resolve() : reject(new Error(log)))
    })
  }
  manifest[source] = `/media/${hash}/index.m3u8`
  console.log(source)
}
await writeFile(path.join(root, 'src/config/videoStreams.json'), JSON.stringify(manifest, null, 2) + '\n')
console.log('Streams prepared without re-encoding. Commit public/media and src/config/videoStreams.json.')
