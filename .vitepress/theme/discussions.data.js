// VitePress data loader for mirrored discussions.
import { loadDiscussions } from '../announcements.mjs'

export default {
    load() {
        return loadDiscussions().map(({ bodyHTML, commentList, ...summary }) => summary)
    },
}
