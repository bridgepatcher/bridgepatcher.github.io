<script setup>
import { computed } from 'vue'
import { withBase } from 'vitepress'
import { filterAnnouncementsForLocale } from '../../announcementFilter.mjs'
import { data } from '../announcements.data'
import AnnouncementList from './AnnouncementList.vue'
import { useStrings } from '../i18n'

const t = useStrings()
const visible = computed(() => filterAnnouncementsForLocale(data, t.value.lang))
</script>

<template>
    <section v-if="visible.length" class="home-announcements">
        <div class="home-announcements-header">
            <h2>{{ t.latestAnnouncements }}</h2>
            <span class="home-announcements-links">
                <a :href="withBase(`${t.prefix}/announcements/`)">{{ t.allAnnouncements }}</a>
                <a :href="withBase('/announcements.xml')" target="_blank" rel="noreferrer">RSS</a>
            </span>
        </div>
        <AnnouncementList :items="data" :limit="3" />
    </section>
</template>
