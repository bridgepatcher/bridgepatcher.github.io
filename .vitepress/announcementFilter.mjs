const PAIR_WINDOW_MS = 48 * 60 * 60 * 1000

// Keeps English pages free of German translations, while letting German pages
// prefer German posts without hiding English-only announcements that have no
// German counterpart posted near the same time.
export function filterAnnouncementsForLocale(items, locale) {
    if (locale === 'en') return items.filter((item) => item.lang !== 'de')
    const deTimes = items
        .filter((item) => item.lang === 'de')
        .map((item) => Date.parse(item.createdAt))
        .filter((t) => !Number.isNaN(t))
    return items.filter((item) => {
        if (item.lang === 'de') return true
        const ts = Date.parse(item.createdAt)
        if (Number.isNaN(ts)) return true
        return !deTimes.some((deTs) => Math.abs(ts - deTs) <= PAIR_WINDOW_MS)
    })
}
