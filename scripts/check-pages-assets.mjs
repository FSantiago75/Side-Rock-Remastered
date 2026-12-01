import { createHash } from 'node:crypto'
import { readFile, readdir, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const directory = fileURLToPath(new URL('../dist/', import.meta.url))
const limit = 25 * 1024 * 1024
async function check(folder) {
  const oversized = []
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const file = path.join(folder, entry.name)
    if (entry.isDirectory()) oversized.push(...await check(file))
    else if ((await stat(file)).size > limit) oversized.push(path.relative(directory, file))
  }
  return oversized
}
const oversized = await check(directory)
if (oversized.length) {
  console.error('Cloudflare Pages: files exceed the 25 MiB limit:\n' + oversized.join('\n'))
  process.exitCode = 1
} else console.log('Cloudflare Pages: all published files are within the 25 MiB limit.')

const root = fileURLToPath(new URL('../', import.meta.url))
const streams = JSON.parse(await readFile(path.join(root, 'src/config/videoStreams.json'), 'utf8'))
for (const [source, stream] of Object.entries(streams)) {
  const hash = createHash('sha256').update(await readFile(path.join(root, 'src/assets', source)))
    .digest('hex').slice(0, 16)
  if (stream !== `/media/${hash}/index.m3u8`) {
    throw new Error(`Video changed: ${source}. Run npm run videos:prepare before publishing.`)
  }
  const playlist = path.join(directory, stream.slice(1))
  const content = await readFile(playlist, 'utf8')
  if (content.includes('#EXT-X-BYTERANGE')) throw new Error(`Stream requires unsupported byte ranges: ${stream}`)
  const references = [
    ...Array.from(content.matchAll(/URI="([^"]+)"/g), match => match[1]),
    ...content.split(/\r?\n/).filter(line => line && !line.startsWith('#')),
  ]
  for (const reference of references) {
    if (!(await stat(path.join(path.dirname(playlist), reference))).isFile()) {
      throw new Error(`Missing stream segment: ${reference}`)
    }
  }
}
console.log(`Cloudflare Pages: ${Object.keys(streams).length} video streams validated.`)
