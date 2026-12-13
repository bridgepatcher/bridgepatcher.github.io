<script setup>
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import { filterAnnouncementsForLocale } from '../../announcementFilter.mjs'
import { formatDate } from '../formatDate'
import { useStrings } from '../i18n'

const props = defineProps({
    items: { type: Array, required: true },
    limit: { type: Number, default: undefined },
    kind: { type: String, default: 'announcements' },
})

const t = useStrings()
const kind = computed(() => props.kind ?? 'announcements')
const showAll = ref(false)

const allItems = computed(() => props.items)
const localeItems = computed(() => (
    kind.value === 'announcements'
        ? filterAnnouncementsForLocale(allItems.value, t.value.lang)
        : allItems.value
))
const hiddenCount = computed(() => Math.max(0, allItems.value.length - localeItems.value.length))
const visibleItems = computed(() => {
    const list = showAll.value ? allItems.value : localeItems.value
    return props.limit ? list.slice(0, props.limit) : list
})
</script>

<template>
    <div class="announcement-list">
        <div v-if="!props.limit && hiddenCount > 0" class="announcement-filter-bar">
            <button type="button" class="announcement-filter-toggle" @click="showAll = !showAll">
                {{ showAll ? t.showLocaleOnly : t.showAllLanguages(hiddenCount) }}
            </button>
        </div>
        <p v-if="!visibleItems.length" class="announcement-empty">
            {{ t.empty[kind] }}
        </p>
        <a
            v-for="a in visibleItems"
            :key="a.number"
            class="announcement-card"
            :href="withBase(`${t.prefix}/${kind}/${a.number}.html`)"
        >
            <span class="announcement-card-date">
                <span v-if="a.pinned" class="announcement-badge">{{ t.pinned }}</span>
                <time :datetime="a.createdAt">{{ formatDate(a.createdAt, t.dateLocale) }}</time>
                <template v-if="a.category && (kind === 'discussions' || a.category !== 'Announcements')"> · {{ a.category }}</template>
            </span>
            <span class="announcement-card-title">{{ a.title }}</span>
            <span v-if="a.labels?.length" class="announcement-labels">
                <span v-for="label in a.labels" :key="label.name" class="announcement-label">{{ label.name }}</span>
            </span>
            <span v-if="a.excerpt" class="announcement-card-excerpt">{{ a.excerpt }}</span>
        </a>
    </div>
</template>
