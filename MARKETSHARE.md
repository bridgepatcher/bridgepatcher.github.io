---
title: OS market share
description: Desktop operating system and macOS version market share worldwide, from StatCounter Global Stats.
---

# OS market share

How many desktop computers worldwide run each operating system, and which macOS versions Macs run.
The numbers come from [StatCounter Global Stats](https://gs.statcounter.com/), are updated with every rebuild of this site and show the newest complete month next to the change against the same month a year earlier (in percentage points).

<script setup>
import { data } from './.vitepress/theme/marketshare.data'
</script>

## Desktop operating systems

<MarketShare :data="data" kind="desktop" />

StatCounter lists Macs as two entries, "OS X" and "macOS", depending on the version string the browser reports. Both are macOS, so this page shows them as one bar.

## macOS versions

<MarketShare :data="data" kind="macos" />

::: warning Why "macOS Catalina" looks so big
Since macOS 11 Big Sur, Safari, Chrome and Firefox report every Mac as "Mac OS X 10.15.7" so websites can't tell the version. StatCounter therefore counts most Macs running Big Sur through Tahoe as **macOS Catalina**. The other entries only cover Macs whose browser still reports the real version, so they are much smaller than the real share of those versions.
:::

Source: [StatCounter Global Stats](https://gs.statcounter.com/) – [desktop OS market share](https://gs.statcounter.com/os-market-share/desktop/worldwide) and [macOS version market share](https://gs.statcounter.com/macos-version-market-share/desktop/worldwide), worldwide. Data licensed under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
