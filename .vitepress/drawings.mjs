import { readdirSync, readFileSync } from 'node:fs'

const directory = new URL('./theme/drawings/', import.meta.url)

// Maps the source of each diagram that has a saved drawing (`<name>.mmd`) to its name.
export function savedDrawings() {
  return new Map(readdirSync(directory)
    .filter(file => file.endsWith('.mmd'))
    .map(file => [readFileSync(new URL(file, directory), 'utf8'), file.slice(0, -'.mmd'.length)]))
}
