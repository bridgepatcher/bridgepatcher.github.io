// Content Security Policy, added to every built page as a <meta> tag (GitHub
// Pages can't send custom HTTP headers). The site shows text written by anyone
// on GitHub, so this is a second line of defence: even if markup slipped
// through, the browser would only run the site's own scripts.
// Used by transformHtml in .vitepress/config.mjs; not active in `yarn dev`.
import { createHash } from 'node:crypto'

const STATCOUNTER = 'https://statcounter.com https://*.statcounter.com'
const METADATA_SCRIPT = '<script>window.__VP_HASH_MAP__='
const INLINE_SCRIPT = /<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g

const hashes = (html) => [...html.matchAll(INLINE_SCRIPT)]
    .map(([, code]) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`)

export function addCsp(html) {
    // Only scripts VitePress and the config put there are allowed: those in
    // <head>, and VitePress' own data script after the page content. Never hash
    // scripts found inside the content, that would allow injected ones.
    const headEnd = html.indexOf('</head>')
    const metadata = html.lastIndexOf(METADATA_SCRIPT)
    if (headEnd === -1 || metadata < headEnd) {
        throw new Error('CSP: unexpected page structure (VitePress update?), see .vitepress/csp.mjs')
    }
    const allowed = new Set([...hashes(html.slice(0, headEnd)), ...hashes(html.slice(metadata))])
    const policy = [
        "default-src 'self'",
        `script-src 'self' ${[...allowed].join(' ')} ${STATCOUNTER}`,
        "style-src 'self' 'unsafe-inline'",
        // Images and videos in mirrored posts come from several GitHub hosts.
        "img-src 'self' data: https:",
        "media-src 'self' https:",
        "font-src 'self' data:",
        `connect-src 'self' ${STATCOUNTER}`,
        'frame-src https://www.youtube.com https://www.youtube-nocookie.com',
        "worker-src 'self'",
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'self'",
    ].join('; ')
    return html.replace('<meta charset="utf-8">', (m) => `${m}\n    <meta http-equiv="Content-Security-Policy" content="${policy}">`)
}
