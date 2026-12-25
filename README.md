---
layout: home

hero:
  name: BridgePatcher
  tagline: Experience macOS just like before
  image:
    src: /homepage.png
    alt: BridgePatcher
  actions:
    - theme: brand
      text: Getting Started →
      link: /START
    - theme: alt
      text: Announcements
      link: /announcements/
    # Direct download of the newest release that has BridgePatcher.pkg, so it
    # also works in old Safari versions that can't render github.com pages.
    # At build time this link is replaced by the newest release that still has
    # the .pkg (scripts/fetch_download.py), since /releases/latest/download/
    # 404s while the newest release has none.
    - theme: alt
      text: Download latest version
      link: https://github.com/bridgepatcher/BridgePatcher/releases/latest/download/BridgePatcher.pkg

features:
  - title: T2 & macOS Tahoe support
    details: "Built to bring macOS 26 Tahoe to dropped Intel and Apple T2 Macs without modifying firmware, keeping the Signed System Volume sealed where native drivers apply."
    link: /TAHOE-DROP
    linkText: View Tahoe status
  - title: Near-native OTA updates
    details: "Install updates from System Settings, with just a couple of additional steps compared to native."
  - title: Zero firmware patching
    details: "Using the capabilities of the OpenCore boot manager, our protocol upgrades are done in memory and are never permanent."
  - title: Supporting more hardware
    details: "New life is breathed into your decade-old graphics card, WiFi, and Bluetooth chipsets. Even your upgraded hardware receives benefits by unlocking exciting features like Hardware Acceleration, AirDrop, Apple Watch Unlock, Sidecar, and much more!"
  - title: Unlock newer features
    details: "Unlock some newer features such as Sidecar, AirPlay to Mac, Night Shift, and Universal Control, even on natively supported models!"
  - title: Help when you need it
    details: "Whether it's getting started or learning the specifics, ask in BridgePatcher's GitHub Discussions or on r/BridgePatcher (Reddit), where users and maintainers of this project help each other."
    link: /discussions/
    linkText: Open the discussions
footer: "This product includes software developed by Dortania and OpenCore Legacy Patcher contributors. Copyright © Dortania 2020-2025 · BridgePatcher © 2026 Albert Müller and BridgePatcher contributors"
---

<HomeAnnouncements />
