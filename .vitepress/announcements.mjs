// Shared loader for the announcements, discussions and issues written by
// scripts/fetch_announcements.py.
// Used by the config (sidebar), the dynamic routes [number].paths.mjs
// and the data loaders for the announcement lists.
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'

export const ANNOUNCEMENTS_FILE = fileURLToPath(new URL('./announcements.json', import.meta.url))
export const ISSUES_FILE = fileURLToPath(new URL('./issues.json', import.meta.url))
export const DISCUSSIONS_FILE = fileURLToPath(new URL('./discussions.json', import.meta.url))

// Titles, bodies and comments are written by anyone with a GitHub account, but
// VitePress, Vite and Rollup use magic strings inside the same data:
//   _vp-fn_...           a string in the site data (e.g. a sidebar title) that
//                        starts with this is run as JavaScript on every page
//   __VP_PARAMS_END__    ends the page's params early, so the build fails
//   __VP_STATIC_..., __VITE_ASSET__..., !~{...}~  are replaced in the bundles
// An invisible zero-width space breaks them up; the text looks the same.
const BUILD_MARKERS = /_(?=_VP_|_VITE_|vp-fn_)|!(?=~\{)/gi

export function neutralizeMarkers(value) {
    if (typeof value === 'string') return value.replace(BUILD_MARKERS, '$&\u200b')
    if (Array.isArray(value)) return value.map(neutralizeMarkers)
    if (value && typeof value === 'object') {
        return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, neutralizeMarkers(v)]))
    }
    return value
}

// Returns [] when the file has not been generated (e.g. local build without
// a token), so the rest of the site still builds.
function load(file, key) {
    try {
        const data = JSON.parse(fs.readFileSync(file, 'utf8'))
        return Array.isArray(data[key]) ? neutralizeMarkers(data[key]) : []
    } catch {
        return []
    }
}

export const loadAnnouncements = () => load(ANNOUNCEMENTS_FILE, 'announcements')
export const loadDiscussions = () => load(DISCUSSIONS_FILE, 'discussions')
export const loadIssues = () => load(ISSUES_FILE, 'issues')
