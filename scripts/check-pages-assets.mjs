import { readdir, stat } from 'node:fs/promises'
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
