// VitePress data loader for the StatCounter market share page
// (written by scripts/fetch_marketshare.py before the build).
import fs from 'node:fs'

const FILE = new URL('../marketshare.json', import.meta.url)

export default {
    watch: ['../marketshare.json'],
    load() {
        try {
            const data = JSON.parse(fs.readFileSync(FILE, 'utf8'))
            const ok = (s) => s && Array.isArray(s.months) && s.months.length && s.series && typeof s.series === 'object'
            return ok(data.desktop) && ok(data.macos) ? data : null
        } catch {
            return null
        }
    },
}
