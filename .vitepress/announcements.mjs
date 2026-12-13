// Shared loader for the announcements, discussions and issues written by
// scripts/fetch_announcements.py.
// Used by the config (sidebar), the dynamic routes [number].paths.mjs
// and the data loaders for the announcement lists.
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'

export const ANNOUNCEMENTS_FILE = fileURLToPath(new URL('./announcements.json', import.meta.url))
export const ISSUES_FILE = fileURLToPath(new URL('./issues.json', import.meta.url))
export const DISCUSSIONS_FILE = fileURLToPath(new URL('./discussions.json', import.meta.url))

// Returns [] when the file has not been generated (e.g. local build without
// a token), so the rest of the site still builds.
function load(file, key) {
    try {
        const data = JSON.parse(fs.readFileSync(file, 'utf8'))
        return Array.isArray(data[key]) ? data[key] : []
    } catch {
        return []
    }
}

export const loadAnnouncements = () => load(ANNOUNCEMENTS_FILE, 'announcements')
export const loadDiscussions = () => load(DISCUSSIONS_FILE, 'discussions')
export const loadIssues = () => load(ISSUES_FILE, 'issues')
