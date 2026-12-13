---
title: Marktanteile der Betriebssysteme
description: Weltweite Marktanteile der Desktop-Betriebssysteme und der macOS-Versionen, von StatCounter Global Stats.
---

# Marktanteile der Betriebssysteme

Wie viele Desktop-Computer weltweit welches Betriebssystem nutzen und welche macOS-Versionen auf Macs laufen.
Die Zahlen stammen von [StatCounter Global Stats](https://gs.statcounter.com/), werden bei jedem Neubau dieser Website aktualisiert und zeigen den neuesten vollständigen Monat sowie die Veränderung gegenüber demselben Monat im Vorjahr (in Prozentpunkten).

<script setup>
import { data } from '../.vitepress/theme/marketshare.data'
</script>

## Desktop-Betriebssysteme

<MarketShare :data="data" kind="desktop" />

StatCounter führt Macs je nach der vom Browser gemeldeten Versionsnummer unter zwei Einträgen, „OS X“ und „macOS“. Beides ist macOS, daher zeigt diese Seite sie als einen Balken.

## macOS-Versionen

<MarketShare :data="data" kind="macos" />

::: warning Warum „macOS Catalina“ so groß aussieht
Seit macOS 11 Big Sur melden Safari, Chrome und Firefox jeden Mac als „Mac OS X 10.15.7“, damit Websites die Version nicht erkennen können. StatCounter zählt deshalb die meisten Macs mit Big Sur bis Tahoe als **macOS Catalina**. Die übrigen Einträge umfassen nur Macs, deren Browser noch die echte Version meldet, und sind daher viel kleiner als der tatsächliche Anteil dieser Versionen.
:::

Quelle: [StatCounter Global Stats](https://gs.statcounter.com/) – [Marktanteile der Desktop-Betriebssysteme](https://gs.statcounter.com/os-market-share/desktop/worldwide) und [Marktanteile der macOS-Versionen](https://gs.statcounter.com/macos-version-market-share/desktop/worldwide), weltweit. Daten lizenziert unter [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/deed.de).
