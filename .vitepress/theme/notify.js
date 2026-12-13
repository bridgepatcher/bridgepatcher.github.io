// Client side of the opt-in browser notifications (see public/notify-sw.js).
import { inBrowser } from 'vitepress'

const KEY = 'bridgepatcher-notify'
const LEGACY_KEY = 'oclp-t2-notify'
const SW_URL = '/notify-sw.js'
const SYNC_TAG = 'bridgepatcher-announcements'
const LEGACY_SYNC_TAG = 'oclp-t2-announcements'
const SYNC_INTERVAL = 6 * 60 * 60 * 1000
const FOREGROUND_INTERVAL = 30 * 60 * 1000

const isSupported = () => inBrowser && 'serviceWorker' in navigator && 'Notification' in window
const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches
    || navigator.standalone === true

function stored() {
    try {
        return localStorage.getItem(KEY) === 'on' || localStorage.getItem(LEGACY_KEY) === 'on'
    } catch {
        return false
    }
}

function store(on) {
    try {
        if (on) localStorage.setItem(KEY, 'on')
        else localStorage.removeItem(KEY)
        localStorage.removeItem(LEGACY_KEY)
    } catch {
        // Storage unavailable (private mode): the toggle just isn't remembered.
    }
}

export function getStatus() {
    if (!inBrowser) return 'unsupported'
    // Safari on iPhone/iPad only offers notifications to home-screen web apps.
    if (!isSupported()) return isIOS() && !isStandalone() ? 'ios-install' : 'unsupported'
    if (Notification.permission === 'denied') return 'denied'
    return stored() && Notification.permission === 'granted' ? 'on' : 'off'
}

async function ourRegistration() {
    const reg = await navigator.serviceWorker.getRegistration('/')
    const script = reg?.active?.scriptURL || reg?.installing?.scriptURL || reg?.waiting?.scriptURL
    return script && new URL(script).pathname === SW_URL ? reg : undefined
}

function send(worker, msg) {
    return new Promise((resolve, reject) => {
        const channel = new MessageChannel()
        channel.port1.onmessage = (e) => (e.data?.ok ? resolve() : reject(new Error(e.data?.error)))
        worker.postMessage(msg, [channel.port2])
    })
}

// Background checks: only granted by Chrome/Edge for sites installed as an app.
async function tryPeriodicSync(reg) {
    try {
        const perm = await navigator.permissions.query({ name: 'periodic-background-sync' })
        if (perm.state !== 'granted' || !('periodicSync' in reg)) return false
        await reg.periodicSync.register(SYNC_TAG, { minInterval: SYNC_INTERVAL })
        await reg.periodicSync.unregister(LEGACY_SYNC_TAG).catch(() => {})
        return true
    } catch {
        return false
    }
}

export async function hasBackgroundChecks() {
    try {
        const reg = await ourRegistration()
        if (!reg || !('periodicSync' in reg)) return false
        const tags = await reg.periodicSync.getTags()
        return tags.includes(SYNC_TAG) || tags.includes(LEGACY_SYNC_TAG)
    } catch {
        return false
    }
}

export async function enableNotifications(lang) {
    const permission = await Notification.requestPermission()
    if (permission !== 'granted') return getStatus()
    await navigator.serviceWorker.register(SW_URL, { scope: '/' })
    const reg = await navigator.serviceWorker.ready
    await send(reg.active, { type: 'enable', lang })
    store(true)
    await tryPeriodicSync(reg)
    return 'on'
}

export async function disableNotifications() {
    store(false)
    const reg = await ourRegistration()
    if (reg) {
        if (reg.active) await send(reg.active, { type: 'disable' }).catch(() => {})
        try {
            await reg.periodicSync?.unregister(SYNC_TAG)
            await reg.periodicSync?.unregister(LEGACY_SYNC_TAG)
        } catch {
            // Not supported; nothing to unregister.
        }
        await reg.unregister()
    }
    return getStatus()
}

// While a page of the site is open: check now and every 30 minutes, and pick
// up background checks if the site was installed as an app in the meantime.
export function startNotifyChecks(getLang) {
    if (getStatus() !== 'on') return
    const run = async () => {
        try {
            const reg = await ourRegistration()
            if (!reg?.active || getStatus() !== 'on') return
            await send(reg.active, { type: 'check', lang: getLang() })
        } catch {
            // Offline or notify.json missing: try again next time.
        }
    }
    ourRegistration().then((reg) => reg && tryPeriodicSync(reg))
    run()
    setInterval(run, FOREGROUND_INTERVAL)
}
