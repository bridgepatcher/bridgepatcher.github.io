import fs from 'node:fs'
import { defineConfig } from 'vitepress'
import multimdTable from 'markdown-it-multimd-table'
import { loadAnnouncements, loadDiscussions, loadIssues } from './announcements.mjs'
import { filterAnnouncementsForLocale } from './announcementFilter.mjs'
import { addCsp } from './csp.mjs'

const titles = {
    "START": "Getting Started",
    "MODELS": "Supported Models",
    "FAQ": "FAQ",
    "INSTALLER": "Creating macOS Installers",
    "BUILD": "Building and installing OpenCore",
    "T2": "Instructions for T2 Macs",
    "BOOT": "Booting OpenCore and macOS",
    "POST-INSTALL": "Post-Installation",
    "TAHOE-DROP": "macOS Tahoe",
    "SEQUOIA-DROP": "macOS Sequoia",
    "SONOMA-DROP": "macOS Sonoma",
    "VENTURA-DROP": "macOS Ventura",
    "MONTEREY-DROP": "macOS Monterey",
    "UPDATE": "Updating",
    "UNINSTALL": "Uninstall",
    "PROCESS": "Background process",
    "TROUBLESHOOT-APP": "Application issues",
    "TROUBLESHOOT-MISC": "Booting, installer and other issues",
    "TROUBLESHOOT-NONMETAL": "Non-Metal issues",
    "TROUBLESHOOT-HARDWARE": "Hardware issues",
    "DEBUG": "How to debug with OpenCore",
    "TIMEMACHINE": "Restoring Time Machine backup",
    "ICNS": "Creating custom icons for OpenCore and Mac Boot Picker",
    "WINDOWS": "Installing Windows",
    "UNIVERSALCONTROL": "Universal Control on unsupported Macs",
    "LICENSE": "OpenCore Legacy Patcher and BridgePatcher License",
    "TERMS": "BridgePatcher Terminology",
    "HOW": "Boot Process with BridgePatcher",
    "PATCHEXPLAIN": "Explaining the patches in BridgePatcher"
}

// German sidebar titles for the pages under de/.
const titlesDe = {
    "START": "Erste Schritte",
    "MODELS": "Unterstützte Modelle",
    "FAQ": "FAQ",
    "INSTALLER": "macOS-Installer erstellen",
    "BUILD": "OpenCore erstellen und installieren",
    "T2": "Anleitung für T2-Macs",
    "BOOT": "OpenCore und macOS booten",
    "POST-INSTALL": "Nach der Installation",
    "TAHOE-DROP": "macOS Tahoe",
    "SEQUOIA-DROP": "macOS Sequoia",
    "SONOMA-DROP": "macOS Sonoma",
    "VENTURA-DROP": "macOS Ventura",
    "MONTEREY-DROP": "macOS Monterey",
    "UPDATE": "Aktualisieren",
    "UNINSTALL": "Deinstallation",
    "PROCESS": "Hintergrundprozess",
    "TROUBLESHOOT-APP": "Probleme mit der Anwendung",
    "TROUBLESHOOT-MISC": "Booten, Installer und Sonstiges",
    "TROUBLESHOOT-NONMETAL": "Non-Metal-Probleme",
    "TROUBLESHOOT-HARDWARE": "Hardware-Probleme",
    "DEBUG": "Debuggen mit OpenCore",
    "TIMEMACHINE": "Time-Machine-Backup wiederherstellen",
    "ICNS": "Eigene Symbole für OpenCore und den Mac-Bootpicker",
    "WINDOWS": "Windows installieren",
    "UNIVERSALCONTROL": "Universelle Steuerung auf nicht unterstützten Macs",
    "LICENSE": "Lizenz von OpenCore Legacy Patcher und BridgePatcher",
    "TERMS": "BridgePatcher-Terminologie",
    "HOW": "Bootvorgang mit BridgePatcher",
    "PATCHEXPLAIN": "Erklärung der Patches in BridgePatcher"
}

// Guide pages that exist in every language. The mirrored announcements,
// discussions and issues also have a German version (German UI, original text)
// under de/announcements/, de/discussions/ and de/issues/.
const TRANSLATED_PAGES = [...Object.keys(titles), 'TROUBLESHOOTING']

// Public URL of the deployed site (GitHub Pages user site at the domain root).
// Used for the sitemap, canonical links and Open Graph tags so search engines
// and link previews always see absolute, stable URLs.
const SITE_URL = 'https://bridgepatcher.github.io/'
const SITE_TITLE = 'BridgePatcher'
const SITE_DESCRIPTION = 'Guide to put macOS on unsupported devices'
const SITE_DESCRIPTION_DE = 'Anleitung, um macOS auf nicht unterstützte Geräte zu bringen'
// BSD 4-Clause condition 3 of Dortania's licence: advertising materials that mention features or use
// of the software (this site, starting with the homepage's feature list) must display this exact
// acknowledgement. It stays in English on the German pages too - the licence prescribes the wording.
// The License Guard checks that every footer shows it.
const ACKNOWLEDGEMENT = 'This product includes software developed by Dortania and OpenCore Legacy Patcher contributors.'
const COPYRIGHT = 'Copyright © Dortania 2020-2025 · BridgePatcher © 2026 Albert Müller and BridgePatcher contributors'
const COPYRIGHT_DE = 'Copyright © Dortania 2020–2025 · BridgePatcher © 2026 Albert Müller und BridgePatcher-Mitwirkende'

// localStorage key holding the visitor's language choice ('en' or 'de').
// Shared with .vitepress/theme/index.js. LEGACY_LANG_KEY keeps existing
// visitors' saved preference across the rename from oclp-t2.
// StatCounter project of this site (public values from StatCounter's install code).
const STATCOUNTER = { project: 13381472, security: '4653bfa7' }

const LANG_KEY = 'bridgepatcher-lang'
const LEGACY_LANG_KEY = 'oclp-t2-lang'

// Runs in <head> before the page renders: marks devices that can't run the
// macOS .pkg (Windows, Android, iOS, iPadOS, watchOS) with the class
// "hide-mac-download" on <html>, which hides the homepage's direct-download
// button (see custom.css). iPads whose browser reports a macOS user agent
// (the iPadOS Safari default) are deliberately treated as Macs: a touch-screen
// check would also hide the button on touch-screen Macs and Macs with a touch
// monitor. Kept ES5 so it also runs in old Safari versions.
const HIDE_MAC_DOWNLOAD = `(function () {
  try {
    var ua = navigator.userAgent || '';
    var platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
    var hide = /Windows|Android|iPhone|iPad|iPod|Watch/i.test(ua) ||
      /^(Windows|Win32|Win64|Android|iPhone|iPad|iPod|iOS)/i.test(platform);
    if (hide) document.documentElement.className += ' hide-mac-download';
  } catch (e) {}
})();`

// Runs in <head>: on a Mac older than macOS 10.13.6 (the oldest release the
// patcher app runs on, see FAQ.md "Application requirements") it shows a
// banner at the top of every page asking the visitor to update first.
// The version comes from the user agent. Browsers freeze it at 10.15.7 only
// on newer releases, so every release older than 10.13.6 is reported as is
// (Safari/Chrome "10_12_6", Firefox "10.12"). Firefox leaves out the patch
// version, so "10.13" without one is not flagged. Plain DOM and ES5 instead
// of a Vue component: the site's JavaScript bundle needs a newer Safari than
// these Macs can run, so a component would never appear there. The banner
// reserves its height through --vp-layout-top-height, which the default
// theme uses to move the nav bar, sidebar and content down.
const OLD_MACOS_BANNER = `(function () {
  try {
    var m = (navigator.userAgent || '').match(/Mac OS X (\\d+)[._](\\d+)(?:[._](\\d+))?/);
    if (!m) return;
    var major = +m[1], minor = +m[2], patch = m[3] === undefined ? null : +m[3];
    var old = major < 10 || (major === 10 && (minor < 13 || (minor === 13 && patch !== null && patch < 6)));
    if (!old) return;
    try { if (sessionStorage.getItem('bridgepatcher-old-macos-dismissed')) return; } catch (e) {}
    var version = major + '.' + minor + (patch !== null ? '.' + patch : '');
    var show = function () {
      if (document.getElementById('old-macos-banner')) return;
      var de = /^\\/de(\\/|$)/.test(location.pathname);
      var t = de ? {
        text: 'Auf deinem Mac l\\u00e4uft macOS ' + version + '. BridgePatcher ben\\u00f6tigt macOS High Sierra 10.13.6 oder neuer \\u2013 bitte aktualisiere auf macOS 10.13.6, um diesen Patcher zu verwenden.',
        link: 'Mehr erfahren', href: '/de/FAQ.html#anforderungen-der-app', close: 'Hinweis schlie\\u00dfen'
      } : {
        text: 'Your Mac is running macOS ' + version + '. BridgePatcher requires macOS High Sierra 10.13.6 or later \\u2013 please update to macOS 10.13.6 to use this patcher.',
        link: 'Learn more', href: '/FAQ.html#application-requirements', close: 'Dismiss notice'
      };
      var root = document.documentElement;
      var bar = document.createElement('div');
      bar.id = 'old-macos-banner';
      bar.setAttribute('role', 'alert');
      var p = document.createElement('p');
      p.appendChild(document.createTextNode(t.text + ' '));
      var a = document.createElement('a');
      a.href = t.href;
      a.appendChild(document.createTextNode(t.link));
      p.appendChild(a);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', t.close);
      btn.title = t.close;
      btn.appendChild(document.createTextNode('\\u00d7'));
      bar.appendChild(p);
      bar.appendChild(btn);
      document.body.insertBefore(bar, document.body.firstChild);
      var fit = function () { root.style.setProperty('--vp-layout-top-height', bar.offsetHeight + 'px'); };
      fit();
      window.addEventListener('resize', fit);
      btn.onclick = function () {
        window.removeEventListener('resize', fit);
        bar.parentNode.removeChild(bar);
        root.style.removeProperty('--vp-layout-top-height');
        try { sessionStorage.setItem('bridgepatcher-old-macos-dismissed', '1'); } catch (e) {}
      };
    };
    if (document.body) show();
    else document.addEventListener('DOMContentLoaded', show);
  } catch (e) {}
})();`

// Runs in <head> before the page renders: on a device whose preferred language
// is German, open the German version of the current page, unless the
// visitor has already picked a language with the language switcher.
const LANG_REDIRECT = `(function () {
  try {
    var pref = null;
    try { pref = localStorage.getItem(${JSON.stringify(LANG_KEY)}) || localStorage.getItem(${JSON.stringify(LEGACY_LANG_KEY)}); } catch (e) {}
    if (pref) return;
    var langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    if (!/^de(-|$)/i.test(langs[0] || '')) return;
    var pages = ${JSON.stringify(TRANSLATED_PAGES)};
    var p = location.pathname, target = null;
    if (p === '/' || p === '/index.html') target = '/de/';
    else if (/^\\/(announcements|discussions|issues)\\//.test(p)) target = '/de' + p;
    else {
      var m = p.match(/^\\/([A-Za-z0-9-]+?)(\\.html)?$/);
      if (m && pages.indexOf(m[1]) !== -1) target = '/de/' + m[1] + '.html';
    }
    if (target) location.replace(target + location.search + location.hash);
  } catch (e) {}
})();`

// Announcements mirrored from the patcher's GitHub Discussions
// (generated by scripts/fetch_announcements.py before the build).
const announcements = loadAnnouncements()
const announcementsEn = filterAnnouncementsForLocale(announcements, 'en')
const announcementsDe = filterAnnouncementsForLocale(announcements, 'de')
const discussions = loadDiscussions()
const issues = loadIssues()

// Direct download of the newest release that still has the .pkg (written by
// scripts/fetch_download.py before the build). /releases/latest/download/
// 404s while the newest release has no .pkg, so the homepage buttons link to
// this release instead. Without the file (local build, API error) the buttons
// keep their /releases/latest/download/ link.
const LATEST_DOWNLOAD = /\/releases\/latest\/download\/BridgePatcher\.pkg$/
const downloadUrl = (() => {
    try {
        const { url } = JSON.parse(fs.readFileSync(new URL('./download.json', import.meta.url), 'utf8'))
        return typeof url === 'string' && url.startsWith('https://github.com/') ? url : null
    } catch {
        return null
    }
})()

// Titles and excerpts of discussions and issues come from anyone with a GitHub
// account. VitePress renders sidebar `text` as raw HTML (v-html), so an
// unescaped title like `<img src=x onerror=...>` would run script on the
// site. Escape them before they reach the sidebar, and keep markup
// characters out of the page <title>/meta description.
const escapeHtml = (s) => String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

const plainText = (s) => String(s ?? '')
    .replace(/</g, '‹')
    .replace(/>/g, '›')
    .replace(/["`]/g, '”')

const RSS_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><title>RSS</title><path d="M6.18 15.64a2.18 2.18 0 0 1 2.18 2.18C8.36 19 7.38 20 6.18 20 5 20 4 19 4 17.82a2.18 2.18 0 0 1 2.18-2.18M4 4.44A15.56 15.56 0 0 1 19.56 20h-2.83A12.73 12.73 0 0 0 4 7.27V4.44m0 5.66a9.9 9.9 0 0 1 9.9 9.9h-2.83A7.07 7.07 0 0 0 4 12.93V10.1Z"/></svg>'

// Maps a source page (e.g. "BUILD.md", "index.md") to its public URL.
// cleanUrls is off, so pages are served as *.html.
const pageUrl = (relativePath) =>
    SITE_URL + relativePath
        .replace(/(^|\/)(index|README)\.md$/, '$1')
        .replace(/\.md$/, '.html')

const group = (text, pages) => ({
    text,
    collapsed: false,
    items: pages.map((page) => ({ text: titles[page] ?? page, link: `/${page}` })),
})

const groupDe = (text, pages) => ({
    text,
    collapsed: false,
    items: pages.map((page) => ({ text: titlesDe[page] ?? page, link: `/de/${page}` })),
})

export default defineConfig({
    lang: 'en-US',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    base: '/',
    rewrites: {
        'README.md': 'index.md',
    },
    srcExclude: ['node_modules/**'],
    lastUpdated: true,
    // Generates /sitemap.xml at build time, excluding mirrored individual
    // community discussion/issue threads (they stay browsable on-site and in
    // local search, while search engines point to official docs and GitHub).
    sitemap: {
        hostname: SITE_URL,
        transformItems: (items) =>
            items.filter((item) => !/(?:^|\/)(?:de\/)?(?:discussions|issues)\/\d+\.html$/.test(item.url)),
    },
    ignoreDeadLinks: false,
    head: [
        ['script', {}, LANG_REDIRECT],
        ['script', {}, HIDE_MAC_DOWNLOAD],
        ['script', {}, OLD_MACOS_BANNER],
        // StatCounter (project "BridgePatcher", invisible counter): shares the
        // visitors' OS, browser and screen with StatCounter Global Stats.
        // Page changes inside the site are recorded in .vitepress/theme/index.js.
        ['script', {}, `var sc_project=${STATCOUNTER.project};var sc_invisible=1;var sc_security=${JSON.stringify(STATCOUNTER.security)};`],
        ['script', { src: 'https://www.statcounter.com/counter/counter.js', async: '' }],
        ['link', { rel: 'icon', href: '/favicon.ico?v=2' }],
        // Lets the site be installed as an app (needed for background checks of
        // the browser notifications, and for notifications at all on iOS).
        ['link', { rel: 'manifest', href: '/manifest.webmanifest' }],
        ['link', { rel: 'apple-touch-icon', href: '/icon-192.png' }],
        ['link', { rel: 'alternate', type: 'application/rss+xml', title: `${SITE_TITLE} – Announcements`, href: `${SITE_URL}announcements.xml` }],
        ['link', { rel: 'alternate', type: 'application/rss+xml', title: `${SITE_TITLE} – Discussions`, href: `${SITE_URL}discussions.xml` }],
        ['link', { rel: 'alternate', type: 'application/rss+xml', title: `${SITE_TITLE} – Issues`, href: `${SITE_URL}issues.xml` }],
        ['meta', { name: 'theme-color', media: '(prefers-color-scheme: light)', content: '#19b3e7' }],
        ['meta', { name: 'theme-color', media: '(prefers-color-scheme: dark)', content: '#2d3033' }],
        // Standard tag; Chrome warns that the apple- prefixed one alone is
        // deprecated. The apple- one stays for older iOS Safari versions.
        ['meta', { name: 'mobile-web-app-capable', content: 'yes' }],
        ['meta', { name: 'apple-mobile-web-app-capable', content: 'yes' }],
        ['meta', { name: 'apple-mobile-web-app-status-bar-style', content: 'black' }],
        ['meta', { property: 'og:site_name', content: SITE_TITLE }],
        ['meta', { property: 'og:type', content: 'website' }],
        ['meta', { property: 'og:image', content: `${SITE_URL}homepage.png` }],
        ['meta', { name: 'twitter:card', content: 'summary' }],
    ],
    // Content Security Policy for every page, see csp.mjs.
    transformHtml: (html) => addCsp(html),
    // Per-page SEO tags: canonical URL plus Open Graph title/description/url,
    // so every guide page is indexed under exactly one address. Translated
    // guide pages also link to each other via hreflang.
    transformPageData(pageData) {
        if (downloadUrl && Array.isArray(pageData.frontmatter.hero?.actions)) {
            for (const action of pageData.frontmatter.hero.actions) {
                if (typeof action.link === 'string' && LATEST_DOWNLOAD.test(action.link)) action.link = downloadUrl
            }
        }
        // Announcement pages get their title/description from the discussion.
        if (/^(de\/)?(announcements|discussions|issues)\//.test(pageData.relativePath) && pageData.params?.title) {
            pageData.title = plainText(pageData.params.title)
            pageData.description = plainText(pageData.params.excerpt)
        }
        const isDe = pageData.relativePath.startsWith('de/')
        const isMirroredThread = /^(de\/)?(discussions|issues)\/(?!index\.md$)/.test(pageData.relativePath)
        const url = pageUrl(pageData.relativePath)
        const title = pageData.frontmatter.title || pageData.title || SITE_TITLE
        const description = pageData.frontmatter.description || pageData.description || (isDe ? SITE_DESCRIPTION_DE : SITE_DESCRIPTION)
        pageData.frontmatter.head ??= []
        pageData.frontmatter.head.push(
            ['meta', { name: 'robots', content: isMirroredThread ? 'noindex, follow' : 'index, follow, max-image-preview:large' }],
            ['link', { rel: 'canonical', href: url }],
            ['meta', { property: 'og:url', content: url }],
            ['meta', { property: 'og:title', content: title === SITE_TITLE ? title : `${title} | ${SITE_TITLE}` }],
            ['meta', { property: 'og:description', content: description }],
            ['meta', { property: 'og:locale', content: isDe ? 'de_DE' : 'en_US' }],
        )
        const basePath = isDe ? pageData.relativePath.slice(3) : pageData.relativePath
        const pageName = basePath.replace(/\.md$/, '')
        if (!isMirroredThread && (pageName === 'index' || pageName === 'README' || TRANSLATED_PAGES.includes(pageName)
            || /^(announcements|discussions|issues)\//.test(pageName))) {
            const enUrl = pageUrl(basePath)
            const deUrl = pageUrl(`de/${basePath}`)
            pageData.frontmatter.head.push(
                ['link', { rel: 'alternate', hreflang: 'en', href: enUrl }],
                ['link', { rel: 'alternate', hreflang: 'de', href: deUrl }],
                ['link', { rel: 'alternate', hreflang: 'x-default', href: enUrl }],
            )
        }
    },
    markdown: {
        // markdown-it-attrs' table rowspan fix-up hides cells of tables built by
        // markdown-it-multimd-table (rowspan via ^^). The docs don't use {attrs}
        // syntax, so turn it off.
        attrs: { disable: true },
        image: {
            lazyLoading: true,
        },
        config: (md) => {
            md.use(multimdTable, { rowspan: true })
            const defaultImage = md.renderer.rules.image
            md.renderer.rules.image = (tokens, idx, options, env, self) => {
                const token = tokens[idx]
                if (!token.attrGet('decoding')) token.attrSet('decoding', 'async')
                return defaultImage
                    ? defaultImage(tokens, idx, options, env, self)
                    : self.renderToken(tokens, idx, options)
            }
        },
    },
    // English lives at the root, German under /de/. VitePress shows a language
    // switcher in the nav bar that jumps to the same page in the other language.
    locales: {
        root: {
            label: 'English',
            lang: 'en-US',
        },
        de: {
            label: 'Deutsch',
            lang: 'de-DE',
            link: '/de/',
            description: SITE_DESCRIPTION_DE,
            themeConfig: {
                nav: [
                    { text: 'Anleitung', link: '/de/START' },
                    { text: 'Ankündigungen', link: '/de/announcements/', activeMatch: '^/de/announcements/' },
                    { text: 'Diskussionen', link: '/de/discussions/', activeMatch: '^/de/discussions/' },
                    { text: 'Issues', link: '/de/issues/', activeMatch: '^/de/issues/' },
                ],
                socialLinks: [
                    { icon: 'github', link: 'https://github.com/bridgepatcher/BridgePatcher/' },
                    { icon: 'reddit', link: 'https://www.reddit.com/r/BridgePatcher/', ariaLabel: 'r/BridgePatcher auf Reddit' },
                    { icon: { svg: RSS_ICON }, link: `${SITE_URL}announcements.xml`, ariaLabel: 'RSS-Feed der Ankündigungen' },
                ],
                editLink: {
                    pattern: 'https://github.com/bridgepatcher/bridgepatcher.github.io/edit/main/:path',
                    text: 'Hilf uns, diese Seite zu verbessern!',
                },
                footer: {
                    message: ACKNOWLEDGEMENT,
                    copyright: COPYRIGHT_DE,
                },
                outline: { level: [2, 2], label: 'Auf dieser Seite' },
                docFooter: { prev: 'Vorherige Seite', next: 'Nächste Seite' },
                lastUpdated: { text: 'Zuletzt aktualisiert' },
                returnToTopLabel: 'Nach oben',
                sidebarMenuLabel: 'Menü',
                darkModeSwitchLabel: 'Erscheinungsbild',
                lightModeSwitchTitle: 'Zum hellen Modus wechseln',
                darkModeSwitchTitle: 'Zum dunklen Modus wechseln',
                langMenuLabel: 'Sprache ändern',
                skipToContentLabel: 'Zum Inhalt springen',
                notFound: {
                    title: 'SEITE NICHT GEFUNDEN',
                    quote: 'Diese Seite gibt es leider nicht.',
                    linkLabel: 'Zur Startseite',
                    linkText: 'Zur Startseite',
                },
                sidebar: {
                    '/de/announcements/': [
                        {
                            text: 'Ankündigungen',
                            items: [
                                { text: 'Alle Ankündigungen', link: '/de/announcements/' },
                                ...announcementsDe.slice(0, 20).map((a) => ({
                                    text: escapeHtml(a.title),
                                    link: `/de/announcements/${a.number}`,
                                })),
                            ],
                        },
                    ],
                    '/de/discussions/': [
                        {
                            text: 'Diskussionen',
                            items: [
                                { text: 'Alle Diskussionen', link: '/de/discussions/' },
                                ...discussions.slice(0, 20).map((d) => ({
                                    text: escapeHtml(d.title),
                                    link: `/de/discussions/${d.number}`,
                                })),
                            ],
                        },
                    ],
                    '/de/issues/': [
                        {
                            text: 'Issues',
                            items: [
                                { text: 'Alle Issues', link: '/de/issues/' },
                                ...issues.slice(0, 20).map((i) => ({
                                    text: escapeHtml(i.title),
                                    link: `/de/issues/${i.number}`,
                                })),
                            ],
                        },
                    ],
                    '/de/': [
                        groupDe('Einführung', ['START', 'MODELS', 'FAQ']),
                        groupDe('Installation', ['INSTALLER', 'BUILD', 'T2', 'BOOT', 'POST-INSTALL']),
                        groupDe('macOS-Unterstützung', ['TAHOE-DROP', 'SEQUOIA-DROP', 'SONOMA-DROP', 'VENTURA-DROP', 'MONTEREY-DROP']),
                        groupDe('Anwendung', ['UPDATE', 'UNINSTALL', 'PROCESS']),
                        groupDe('Fehlerbehebung', ['TROUBLESHOOT-APP', 'TROUBLESHOOT-MISC', 'TROUBLESHOOT-NONMETAL', 'TROUBLESHOOT-HARDWARE', 'DEBUG']),
                        groupDe('Sonstiges', ['TIMEMACHINE', 'ICNS', 'WINDOWS', 'UNIVERSALCONTROL']),
                        groupDe('Danksagung', ['LICENSE']),
                        groupDe('Dokumentation', ['TERMS', 'HOW', 'PATCHEXPLAIN']),
                    ],
                },
            },
        },
    },
    themeConfig: {
        logo: '/homepage.png',
        // The full title is too wide for the sidebar column and overflows past
        // its divider, so use a short name in the nav bar. `title` above is
        // still used for browser tabs and page metadata.
        siteTitle: 'BridgePatcher',
        outline: [2, 2],
        nav: [
            { text: 'Guide', link: '/START' },
            { text: 'Announcements', link: '/announcements/', activeMatch: '^/announcements/' },
            { text: 'Discussions', link: '/discussions/', activeMatch: '^/discussions/' },
            { text: 'Issues', link: '/issues/', activeMatch: '^/issues/' },
        ],
        socialLinks: [
            { icon: 'github', link: 'https://github.com/bridgepatcher/BridgePatcher/' },
            { icon: 'reddit', link: 'https://www.reddit.com/r/BridgePatcher/', ariaLabel: 'r/BridgePatcher on Reddit' },
            { icon: { svg: RSS_ICON }, link: `${SITE_URL}announcements.xml`, ariaLabel: 'Announcements RSS feed' },
        ],
        editLink: {
            pattern: 'https://github.com/bridgepatcher/bridgepatcher.github.io/edit/main/:path',
            text: 'Help us improve this page!',
        },
        search: {
            provider: 'local',
            options: {
                locales: {
                    de: {
                        translations: {
                            button: { buttonText: 'Suchen', buttonAriaLabel: 'Suchen' },
                            modal: {
                                displayDetails: 'Detailansicht anzeigen',
                                resetButtonTitle: 'Suche zurücksetzen',
                                backButtonTitle: 'Suche schließen',
                                noResultsText: 'Keine Ergebnisse für',
                                footer: {
                                    selectText: 'auswählen',
                                    navigateText: 'navigieren',
                                    closeText: 'schließen',
                                },
                            },
                        },
                    },
                },
            },
        },
        footer: {
            message: ACKNOWLEDGEMENT,
            copyright: COPYRIGHT,
        },
        sidebar: {
            '/announcements/': [
                {
                    text: 'Announcements',
                    items: [
                        { text: 'All announcements', link: '/announcements/' },
                        ...announcementsEn.slice(0, 20).map((a) => ({
                            text: escapeHtml(a.title),
                            link: `/announcements/${a.number}`,
                        })),
                    ],
                },
            ],
            '/discussions/': [
                {
                    text: 'Discussions',
                    items: [
                        { text: 'All discussions', link: '/discussions/' },
                        ...discussions.slice(0, 20).map((d) => ({
                            text: escapeHtml(d.title),
                            link: `/discussions/${d.number}`,
                        })),
                    ],
                },
            ],
            '/issues/': [
                {
                    text: 'Issues',
                    items: [
                        { text: 'All issues', link: '/issues/' },
                        ...issues.slice(0, 20).map((i) => ({
                            text: escapeHtml(i.title),
                            link: `/issues/${i.number}`,
                        })),
                    ],
                },
            ],
            '/': [
                group('Introduction', ['START', 'MODELS', 'FAQ']),
                group('How to install', ['INSTALLER', 'BUILD', 'T2', 'BOOT', 'POST-INSTALL']),
                group('macOS Support', ['TAHOE-DROP', 'SEQUOIA-DROP', 'SONOMA-DROP', 'VENTURA-DROP', 'MONTEREY-DROP']),
                group('Application', ['UPDATE', 'UNINSTALL', 'PROCESS']),
                group('Troubleshooting', ['TROUBLESHOOT-APP', 'TROUBLESHOOT-MISC', 'TROUBLESHOOT-NONMETAL', 'TROUBLESHOOT-HARDWARE', 'DEBUG']),
                group('Misc', ['TIMEMACHINE', 'ICNS', 'WINDOWS', 'UNIVERSALCONTROL']),
                group('Credit', ['LICENSE']),
                group('Documentation', ['TERMS', 'HOW', 'PATCHEXPLAIN']),
            ],
        },
    },
})
