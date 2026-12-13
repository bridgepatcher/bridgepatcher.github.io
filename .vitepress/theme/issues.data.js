// VitePress data loader for mirrored issues.
import { loadIssues } from '../announcements.mjs'

export default {
    load() {
        return loadIssues().map(({ bodyHTML, commentList, ...summary }) => summary)
    },
}
