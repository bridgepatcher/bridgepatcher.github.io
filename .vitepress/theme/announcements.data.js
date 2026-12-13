// VitePress data loader for mirrored announcements.
import { loadAnnouncements } from '../announcements.mjs'

export default {
    load() {
        return loadAnnouncements().map(({ bodyHTML, commentList, ...summary }) => summary)
    },
}
