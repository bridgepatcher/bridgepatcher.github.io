<script setup>
import { onMounted, ref } from 'vue'
import { useStrings } from '../i18n'
import {
    disableNotifications,
    enableNotifications,
    getStatus,
    hasBackgroundChecks,
} from '../notify'

const t = useStrings()
// Rendered only in the browser: the status depends on browser APIs.
const status = ref('loading')
const background = ref(false)
const busy = ref(false)
const failed = ref(false)

onMounted(async () => {
    status.value = getStatus()
    if (status.value === 'on') background.value = await hasBackgroundChecks()
})

async function run(action) {
    busy.value = true
    failed.value = false
    try {
        status.value = await action()
        background.value = status.value === 'on' && await hasBackgroundChecks()
    } catch {
        failed.value = true
        status.value = getStatus()
    } finally {
        busy.value = false
    }
}

const enable = () => run(() => enableNotifications(t.value.lang))
const disable = () => run(disableNotifications)
</script>

<template>
    <div v-if="status !== 'loading'" class="notify-box">
        <template v-if="status === 'off'">
            <button type="button" class="notify-button" :disabled="busy" @click="enable">
                <svg class="notify-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                {{ t.notify.enable }}
            </button>
            <p class="notify-hint">{{ t.notify.hintOff }}</p>
        </template>
        <template v-else-if="status === 'on'">
            <p class="notify-state">
                <svg class="notify-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <polyline points="20 6 9 17 4 12" />
                </svg>
                {{ t.notify.on }}
            </p>
            <p class="notify-hint">{{ background ? t.notify.background : t.notify.foreground }}</p>
            <button type="button" class="notify-button notify-button-alt" :disabled="busy" @click="disable">
                {{ t.notify.disable }}
            </button>
        </template>
        <p v-else class="notify-hint">{{ t.notify[status] }}</p>
        <p v-if="failed" class="notify-hint notify-error">{{ t.notify.error }}</p>
    </div>
</template>
