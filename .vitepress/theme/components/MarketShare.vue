<script setup>
// Bar chart of StatCounter market share for the newest month, with the
// change against the same month a year earlier. Data comes from
// scripts/fetch_marketshare.py via .vitepress/theme/marketshare.data.js.
import { computed } from 'vue'
import { useData } from 'vitepress'

const props = defineProps({
    data: { type: Object, default: null },
    kind: { type: String, required: true }, // 'desktop' or 'macos'
    top: { type: Number, default: 8 },
})

const { lang } = useData()
const de = computed(() => String(lang.value || '').startsWith('de'))
const t = computed(() => de.value
    ? { other: 'Andere', share: 'Anteil', change: 'ggü. Vorjahr', unavailable: 'Die Daten von StatCounter konnten gerade nicht geladen werden.', open: 'Direkt bei StatCounter ansehen', pp: 'Pp.' }
    : { other: 'Other', share: 'Share', change: 'vs. last year', unavailable: 'The StatCounter data could not be loaded right now.', open: 'View it on StatCounter', pp: 'pp' })

const FALLBACK = {
    desktop: 'https://gs.statcounter.com/os-market-share/desktop/worldwide',
    macos: 'https://gs.statcounter.com/macos-version-market-share/desktop/worldwide',
}

const stat = computed(() => props.data?.[props.kind] ?? null)
const source = computed(() => stat.value?.source || FALLBACK[props.kind])

const monthLabel = computed(() => {
    const m = stat.value?.months?.at(-1)
    if (!m) return ''
    const [y, mo] = m.split('-').map(Number)
    return new Date(Date.UTC(y, mo - 1, 1)).toLocaleDateString(de.value ? 'de-DE' : 'en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
})

const rows = computed(() => {
    if (!stat.value) return []
    const series = { ...stat.value.series }
    // StatCounter lists Macs whose browser reports "Mac OS X 10_15_7" (every
    // current Safari, Chrome and Firefox) as "OS X" and the rest as "macOS".
    // Both are macOS, so show them as one bar.
    if (props.kind === 'desktop' && series['OS X']) {
        const mac = series.macOS || series['OS X'].map(() => 0)
        series.macOS = series['OS X'].map((v, i) => v + (mac[i] || 0))
        delete series['OS X']
    }
    const n = stat.value.months.length
    const items = Object.entries(series)
        .map(([name, values]) => ({ name, now: values[n - 1] ?? 0, then: values[0] ?? 0 }))
        .filter((r) => r.now > 0 || r.then > 0)
        .sort((a, b) => b.now - a.now)
    // StatCounter's own "Other" entry goes into the "Other" bar at the end.
    const isOther = (r) => /^other$/i.test(r.name)
    const named = items.filter((r) => !isOther(r))
    const shown = named.slice(0, props.top)
    const rest = [...named.slice(props.top), ...items.filter(isOther)]
    if (rest.length) {
        shown.push({
            name: t.value.other,
            now: rest.reduce((s, r) => s + r.now, 0),
            then: rest.reduce((s, r) => s + r.then, 0),
            other: true,
        })
    }
    const max = Math.max(...shown.map((r) => r.now), 1)
    return shown.map((r) => ({ ...r, width: (r.now / max) * 100, delta: n > 1 ? r.now - r.then : null }))
})

const fmt = (v) => v.toLocaleString(de.value ? 'de-DE' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const fmtDelta = (v) => {
    if (v === null) return '–'
    const r = Math.round(v * 100) / 100
    return (r > 0 ? '+' : r < 0 ? '−' : '±') + fmt(Math.abs(r)) + ' ' + t.value.pp
}
</script>

<template>
    <div class="market-share">
        <template v-if="rows.length">
            <p class="ms-month">{{ monthLabel }}</p>
            <div class="ms-head" aria-hidden="true">
                <span></span><span></span><span>{{ t.share }}</span><span>{{ t.change }}</span>
            </div>
            <div v-for="r in rows" :key="r.name" class="ms-row" :class="{ 'ms-other': r.other }">
                <span class="ms-name">{{ r.name }}</span>
                <span class="ms-track"><span class="ms-bar" :style="{ width: r.width + '%' }"></span></span>
                <span class="ms-value">{{ fmt(r.now) }} %</span>
                <span class="ms-delta" :class="{ up: r.delta > 0.005, down: r.delta < -0.005 }">{{ fmtDelta(r.delta) }}</span>
            </div>
        </template>
        <p v-else class="ms-unavailable">
            {{ t.unavailable }}
            <a :href="source" target="_blank" rel="noreferrer">{{ t.open }} ↗</a>
        </p>
    </div>
</template>

<style scoped>
.market-share {
    margin: 16px 0 24px;
}
.ms-month {
    margin: 0 0 8px;
    font-size: 14px;
    color: var(--vp-c-text-2);
}
.ms-head,
.ms-row {
    display: grid;
    grid-template-columns: minmax(7rem, 11rem) 1fr 5rem 7rem;
    gap: 12px;
    align-items: center;
}
.ms-head {
    font-size: 12px;
    color: var(--vp-c-text-3);
    text-align: right;
    padding-bottom: 4px;
}
.ms-row {
    padding: 5px 0;
    border-top: 1px solid var(--vp-c-divider);
    font-size: 14px;
}
.ms-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.ms-track {
    height: 10px;
    border-radius: 5px;
    background: var(--vp-c-default-soft);
    overflow: hidden;
}
.ms-bar {
    display: block;
    height: 100%;
    border-radius: 5px;
    background: var(--vp-c-brand-1);
}
.ms-other .ms-bar {
    background: var(--vp-c-text-3);
}
.ms-value,
.ms-delta {
    text-align: right;
    font-variant-numeric: tabular-nums;
}
.ms-delta {
    color: var(--vp-c-text-2);
    font-size: 13px;
}
.ms-delta.up {
    color: var(--vp-c-green-1);
}
.ms-delta.down {
    color: var(--vp-c-red-1);
}
.ms-unavailable {
    color: var(--vp-c-text-2);
}
@media (max-width: 640px) {
    .ms-head,
    .ms-row {
        grid-template-columns: 8rem 1fr 4.5rem;
    }
    .ms-head span:last-child,
    .ms-delta {
        display: none;
    }
}
</style>
