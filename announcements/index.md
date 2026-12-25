---
title: Announcements
description: Official news and important notices from the maintainers of BridgePatcher.
lastUpdated: false
editLink: false
prev: false
next: false
---

# Announcements

Official announcements from the maintainers of BridgePatcher, mirrored
automatically from the Announcements category of
[GitHub Discussions](https://github.com/bridgepatcher/BridgePatcher/discussions/categories/announcements):
pinned ones first, then the newest. You can comment on each of them on GitHub.
Questions, ideas and everything else from the community are under [Discussions](/discussions/) or on [r/BridgePatcher on Reddit](https://www.reddit.com/r/BridgePatcher/).

Want to be notified? Subscribe to the <a href="/announcements.xml" target="_blank" rel="noreferrer">RSS feed</a>
or turn on browser notifications:

<script setup>
import { data } from '../.vitepress/theme/announcements.data'
</script>

<NotifyButton />

<AnnouncementList :items="data" />
