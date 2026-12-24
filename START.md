# Getting Started

BridgePatcher uses **OpenCore**, a boot manager that injects and patches data in memory instead of modifying your Mac's firmware. That allows unsupported Intel Macs—including T2 Macs—to boot and run newer macOS releases with a near-native experience.

## Setup overview

Back up your data before starting, and make sure your Mac is updated to its latest native macOS release so its firmware is current.

1. **Check compatibility and requirements** — Verify your Mac on the [Supported Models](./MODELS.md) page and review the [FAQ](./FAQ.md). If you are installing macOS 26 Tahoe, also read the [macOS Tahoe](./TAHOE-DROP.md) status page.
2. **Create a macOS installer USB** — Follow [Creating macOS Installers](./INSTALLER.md) (a 32 GB USB drive is recommended).
3. **Build and install OpenCore** — Follow [Building and installing OpenCore](./BUILD.md) to write OpenCore to your installer drive.
4. **T2 Macs only** — Before OpenCore can boot, disable Secure Boot and SIP in macOS Recovery by following [Instructions for T2 Macs](./T2.md). For macOS Tahoe on a T2 Mac, install to a **separate APFS volume** instead of upgrading Sequoia in place.
5. **Boot OpenCore and install macOS** — Follow [Booting OpenCore and macOS](./BOOT.md).
6. **Finish post-installation** — Follow [Post-Installation](./POST-INSTALL.md) to move OpenCore to your internal drive and apply root patches if your model needs them (unsupported T2 Macs whose drivers work natively on Tahoe should skip root patching so the system volume stays sealed).

## Need help?

If any terms are unfamiliar, see [BridgePatcher Terminology](./TERMS.md). For troubleshooting, check the guides below or ask in [GitHub Discussions](https://github.com/bridgepatcher/BridgePatcher/discussions) or on [r/BridgePatcher](https://www.reddit.com/r/BridgePatcher/):

* [Application issues](./TROUBLESHOOT-APP.md)
* [Booting, installer and other issues](./TROUBLESHOOT-MISC.md)
* [Non-Metal issues](./TROUBLESHOOT-NONMETAL.md)
* [Hardware issues](./TROUBLESHOOT-HARDWARE.md)

::: tip Next step
Check that your Mac is listed on [Supported Models](./MODELS.md).
:::
