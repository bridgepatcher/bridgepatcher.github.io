import DefaultTheme from 'vitepress/theme'
import { onMounted, watch, nextTick } from 'vue'
import { inBrowser, useRoute } from 'vitepress'
import mediumZoom from 'medium-zoom'
import AnnouncementList from './components/AnnouncementList.vue'
import AnnouncementPage from './components/AnnouncementPage.vue'
import HomeAnnouncements from './components/HomeAnnouncements.vue'
import NotifyButton from './components/NotifyButton.vue'
import { startNotifyChecks } from './notify'
import './custom.css'

// Same keys as the language redirect script in .vitepress/config.mjs.
const LANG_KEY = 'bridgepatcher-lang'
const LEGACY_LANG_KEY = 'oclp-t2-lang'

// Pages that exist in English and German: the guide pages plus the mirrored
// announcements, discussions and issues (German UI, original text).
const isTranslatedPage = (path) =>
    /^\/(de\/)?([A-Za-z0-9-]+(\.html)?)?$/.test(path)
    || /^\/(de\/)?(announcements|discussions|issues)\//.test(path)

export default {
    extends: DefaultTheme,
    enhanceApp({ app }) {
        app.component('AnnouncementList', AnnouncementList)
        app.component('AnnouncementPage', AnnouncementPage)
        app.component('HomeAnnouncements', HomeAnnouncements)
        app.component('NotifyButton', NotifyButton)
    },
    setup() {
        const route = useRoute()
        const initZoom = () => {
            mediumZoom('.vp-doc :not(a) > img', { background: 'var(--vp-c-bg)' })
        }
        // Remember the language of the page being read, so that a
        // visitor who switches languages with the language menu keeps that
        // choice and is no longer redirected automatically.
        const rememberLanguage = () => {
            if (!inBrowser || !isTranslatedPage(route.path)) return
            try {
                localStorage.setItem(LANG_KEY, route.path.startsWith('/de/') ? 'de' : 'en')
                localStorage.removeItem(LEGACY_LANG_KEY)
            } catch {
                // Storage can be unavailable (private mode); nothing to remember then.
            }
        }
        onMounted(() => {
            initZoom()
            rememberLanguage()
            // Opt-in browser notifications (see notify.js): check for new
            // announcements while the site is open.
            startNotifyChecks(() => (route.path.startsWith('/de/') ? 'de' : 'en'))
        })
        watch(() => route.path, () => {
            nextTick(initZoom)
            rememberLanguage()
            // VitePress changes pages without reloading, so StatCounter's
            // counter.js only sees the first page on its own.
            try {
                window._statcounter?.record_pageview?.()
            } catch {
                // Blocked or not loaded yet (ad blocker, offline): nothing to record.
            }
        })
    },
}
