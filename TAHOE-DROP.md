# macOS Tahoe

<img width="1064" height="370" alt="macOS Tahoe" src="./images/macos-tahoe.png" />

*Here we are, the last for intel Macs*

macOS 26 Tahoe is the last major macOS release that Apple ships for Intel Macs. It drops a large number of Intel Macs, most of them with a T2 security chip, which makes it the main focus of BridgePatcher.

Support for macOS Tahoe in BridgePatcher is currently in **beta** (`4.0.0 beta 9` / `4.0.0.2009000`). Expect bugs, back up your data first, and please report issues on [GitHub Discussions](https://github.com/bridgepatcher/BridgePatcher/discussions) or [r/BridgePatcher](https://www.reddit.com/r/BridgePatcher/).


## Newly dropped hardware

* MacBookAir9,1 :       MacBook Air (Retina, 13-inch, 2020)
* MacBookPro15,1 :      MacBook Pro (15-inch, 2018 and 2019)
* MacBookPro15,2 :      MacBook Pro (13-inch, 2018 and 2019, 4 Thunderbolt 3 ports)
* MacBookPro15,3 :      MacBook Pro (15-inch, 2018 and 2019, Vega graphics)
* MacBookPro15,4 :      MacBook Pro (13-inch, 2019, 2 Thunderbolt 3 ports)
* MacBookPro16,3 :      MacBook Pro (13-inch, 2020, 2 Thunderbolt 3 ports)
* Macmini8,1 :          Mac mini (Late 2018)
* iMac19,1 :            iMac (Retina 5K, 27-inch, 2019)
* iMac19,2 :            iMac (Retina 4K, 21.5-inch, 2019)
* iMacPro1,1 :          iMac Pro (2017)

All of these models except the iMac (2019) have a T2 security chip.

The only Intel Macs that still run Tahoe natively are the MacBook Pro (16-inch, 2019), MacBook Pro (13-inch, 2020, 4 Thunderbolt 3 ports), iMac (Retina 5K, 27-inch, 2020) and Mac Pro (2019).

## Current status

BridgePatcher supports installing and booting macOS Tahoe on the Intel Mac families below, though some hardware and upgrade caveats remain (details further down this page):

| Model family | Identifiers | Notes |
| :--- | :--- | :--- |
| MacBook (2008–2017) | `MacBook5,1` – `MacBook10,1` | Non-Metal / Legacy Metal root patches (native graphics on `MacBook10,1`) |
| MacBook Air (2008–2020) | `MacBookAir2,1` – `MacBookAir9,1` | `MacBookAir8,1`–`9,1` are T2 Macs (beta) |
| MacBook Pro (2008–2020) | `MacBookPro4,1` – `MacBookPro15,4`, `MacBookPro16,3` | `MacBookPro13,2`/`13,3`/`14,2`/`14,3` (T1) have default Touch ID + iCloud + Watch Unlock on Tahoe (`4.0.0 beta 9+`); `15,x` & `16,3` are T2 Macs (beta; `15,3` Vega 16/20 untested); `16,1`, `16,2`, `16,4` run Tahoe natively |
| Mac mini (2009–2018) | `Macmini3,1` – `Macmini8,1` | `Macmini8,1` is a T2 Mac (beta; verified on hardware) |
| iMac (2007–2019) | `iMac7,1` – `iMac19,2` | `iMac20,1` / `20,2` run Tahoe natively |
| iMac Pro (2017) | `iMacPro1,1` | T2 Mac (beta); verified on hardware (native Radeon Pro Vega 56 Metal 3 & `BCM4364B2` Wi-Fi) |
| Mac Pro (2008–2013) | `MacPro3,1` – `MacPro6,1` | `MacPro7,1` runs Tahoe natively |
| Xserve (2008–2009) | `Xserve2,1` – `Xserve3,1` | Non-Metal root patches |

For Macs **without** a T2 chip, BridgePatcher can install macOS Tahoe and apply root patches, though some challenges remain (see below).

For **T2 Macs**, BridgePatcher (`4.0.0 beta 9` / `4.0.0.2009000`) installs macOS Tahoe, boots to the desktop, supports incremental Software Updates, and provides SSV-safe Wi-Fi across all 10 Tahoe-dropped T2 models. Installing to a **separate APFS volume** instead of upgrading Sequoia in place is still recommended so your native macOS and Recovery remain intact. See [T2 security chip](#t2-security-chip) below and [T2 Macs and macOS Tahoe](MODELS.md#t2-macs-and-macos-tahoe) for per-model notes.

## Non-functional features

On majority of patched Macs, iPhone Mirroring and Apple Intelligence won't be functional.

iPhone Mirroring requires T2 for attestation and Apple Intelligence requires an NPU only found in Apple Silicon, the patcher is unable to provide a fix for these as they're hardware requirements.

## Issues

* [T2 Security chip](#t2-security-chip)
* [T1 Security chip (Touch Bar MacBook Pro 2016–2017)](#t1-security-chip-touch-bar-macbook-pro-2016-2017)
* [Audio support](#audio-support)
* [Dual socket CPUs with Mac Pros and Xserve](#dual-socket-cpus-with-mac-pro-2008-and-xserve-2008)
* [USB 1.1 (OHCI/UHCI) Support](#usb-1-1-ohci-uhci-support)
* [Graphics support and issues](#graphics-support-and-issues)


### T2 security chip

Booting unsupported T2 Macs through OpenCorePkg used to end in a kernel panic, because AppleKeyStore.kext ran into timeouts while communicating with the T2 chip:

```
"AppleKeyStore":3212:0: sks timeout strike 18
"AppleKeyStore":3212:0: sks timeout strike 19
"AppleKeyStore":3212:0: sks timeout strike 20
panic(cpu 0 caller 0xffffff801cd12509): "AppleSEPManager panic for "AppleKeyStore": sks request timeout" @AppleSEPManagerIntel.cpp:809
```

**This panic no longer occurs.** BridgePatcher now gets past the AppleKeyStore timeouts on unsupported T2 Macs, so the machines boot into the Tahoe installer.

The installation now completes as well, and unsupported T2 Macs boot to the desktop with Software Update / Cryptex support (`T2TahoeFixup 1.2.0`, `T2WLANInjector 1.2.0`, and `T2WLANHashstore 1.2.0` starting in `4.0.0 beta 6`, fixing incremental update `BuildManifest.plist` hash verification and automatic reboot after a kernel panic). Expect bugs while work continues on remaining issues.

::: warning Separate APFS volume recommended
Create a new APFS volume in Disk Utility (inside your existing container) instead of doing an in-place upgrade over macOS Sequoia. This keeps your native macOS and native macOS Recovery intact, and back up important data before starting.
:::

**Hardware status on Tahoe-dropped T2 Macs (`4.0.0 beta 9` — 9 of 10 models confirmed booting to desktop):**

| Identifier | Model | Graphics | Wi-Fi on Tahoe | Status |
| :--- | :--- | :--- | :--- | :--- |
| `MacBookAir8,1` | MacBook Air (Retina, 13-inch, 2018) | Intel UHD 617 (native) | `BCM4355` (SSV-safe staging) | Verified desktop boot (`BCM4355` Wi-Fi staging supported) |
| `MacBookAir8,2` | MacBook Air (Retina, 13-inch, 2019) | Intel UHD 617 (native) | `BCM4355` (SSV-safe staging) | Verified on hardware (internal SSD + EFI, Wi-Fi, BT coex, sleep/wake) |
| `MacBookAir9,1` | MacBook Air (Retina, 13-inch, 2020) | Intel Iris Plus (native) | `BCM4377b` (SSV-safe staging) | Verified on hardware (desktop boot & `BCM4377b` Wi-Fi confirmed) |
| `MacBookPro15,1` | MacBook Pro (15-inch, 2018–2019, Polaris) | Intel UHD 630 + Radeon Pro 555X/560X (native) | `BCM4364` (native) | Verified on hardware (internal SSD, dual-GPU Metal, Touch ID, FileVault) |
| `MacBookPro15,2` | MacBook Pro (13-inch, 2018–2019, 4 TB3) | Intel Iris Plus 655 (native) | `BCM4364` (native) | Verified on hardware (separate APFS volume, native drivers) |
| `MacBookPro15,3` | MacBook Pro (15-inch, 2018–2019, Vega) | Intel UHD 630 + AMD Vega 16/20 (untested) | `BCM4364` (native) | Untested (no confirmed hardware report yet) |
| `MacBookPro15,4` | MacBook Pro (13-inch, 2019, 2 TB3) | Intel Iris Plus 645 (native) | `BCM4377b` (SSV-safe staging) | Verified on hardware (desktop boot, `BCM4377b` Wi-Fi + BT confirmed) |
| `MacBookPro16,3` | MacBook Pro (13-inch, 2020, 2 TB3) | Intel Iris Plus 645 (native) | `BCM4377b` (SSV-safe staging) | Verified desktop boot (`BCM4377b` Wi-Fi shipped; awaiting `16,3` Wi-Fi report) |
| `Macmini8,1` | Mac mini (Late 2018) | Intel UHD 630 (native) | `BCM4364` (native) | Verified on hardware (internal SSD + EFI, UHD 630, sleep/wake) |
| `iMacPro1,1` | iMac Pro (2017) | Radeon Pro Vega 56/64/64X (native Metal 3 on Vega 56) | `BCM4364B2` (native) | Verified on hardware (5K Vega 56 Metal 3, Wi-Fi, 10GbE, FileVault, sealed SSV) |

**Booting the macOS Tahoe installer on T2 Macs:**

* Start the installer from **bootable install media** via OpenCore (`EFI Boot`), not by opening `Install macOS Tahoe.app` from inside macOS Sequoia or Sonoma. `T2TahoeFixup` intentionally uses `MinKernel 25.0.0` (dormant below Darwin 25 / Tahoe) so native Sequoia or Sonoma dual-boots keep authentic hardware identity; launching the installer app inside Darwin 24 reports *"not compatible with this Mac"* by design. See [Instructions for T2 Macs](T2.md) for USB and optional temporary internal HFS+ partition instructions.

**T2 `bridgeOS` firmware requirement:**

* Unsupported T2 Macs do **not** receive `bridgeOS` firmware updates while installing macOS Tahoe. If your Mac is coming from an older macOS release (such as macOS 10.15 Catalina through early macOS 14 Sonoma before `22P`), update natively to **macOS 15 Sequoia** first — or to the latest **macOS 14 Sonoma** (`14.7+` / `14.8+`, which includes `22P`/`23P` `bridgeOS`) on `MacBookAir8,1` and `MacBookAir8,2`, which cap at Sonoma — or flash the latest `bridgeOS` via **DFU Revive** from a second Mac before installing Tahoe.
* Running Tahoe on an outdated `bridgeOS` causes GUI authorization prompts, System Settings, iCloud sign-in, and Touch ID to reject valid passwords (even when login and Terminal `sudo` still work). Check your firmware version with `system_profiler SPiBridgeDataType`, and see [Troubleshooting](TROUBLESHOOT-MISC.md#t2-mac-rejects-password-in-gui-prompts-or-icloud-on-tahoe).

**Wi-Fi and root patching on T2 Macs:**

* **`BCM4364` models (`MacBookPro15,1`, `MacBookPro15,2`, `MacBookPro15,3`, `Macmini8,1`, `iMacPro1,1`):** Wi-Fi, Bluetooth, T2 audio, and stock GPU drivers work natively on Tahoe (including Radeon Pro Vega 56 Metal 3 on `iMacPro1,1`; `MacBookPro15,3` Vega 16/20 remains untested). **Do not run Post-Install Root Patching** on these models so your Signed System Volume stays sealed.
* **`BCM4355` (`MacBookAir8,1`, `MacBookAir8,2`) and `BCM4377b` (`MacBookPro15,4`, `MacBookPro16,3`, `MacBookAir9,1`) models:** Both chipsets are supported without touching `/System` via `T2WLANInjector 1.2.0`, `T2WLANHashstore 1.2.0`, and `T2TahoeFixup 1.2.0`. In `4.0.0 beta 8` and newer, open BridgePatcher → **macOS** (or **Post-Install Root Patch**) → **Stage T2 Wi-Fi Firmware** and click **Fetch from Apple (~60 MB)** to download only the verified firmware files directly from Apple's update server, **Choose Installer...** to extract them from a local macOS 12–15 installer (`.app`, `InstallAssistant.pkg`, `SharedSupport.dmg`, or update `.zip`), or point to a mounted macOS 12–15 volume or folder. CLI users can run `--stage_t2_wifi_firmware --t2_wifi_fetch_apple` or `--stage_t2_wifi_firmware --t2_wifi_source <path>`. Do not run Post-Install Root Patching after staging Wi-Fi firmware so SSV stays sealed.

**SIP on T2 Macs (`4.0.0 beta 9` and newer):**

* BridgePatcher defaults T2 SIP to `0x803` (`ALLOW_UNAUTHENTICATED_ROOT`, required so macOS Tahoe installs and Software Updates do not fail with Error -81).
* SIP is now adjustable on T2 Macs under **OpenCore → Security** (**Reset SIP** returns to `0x803`). You can enable full SIP (`0x0`) after installing Tahoe, then turn `ALLOW_UNAUTHENTICATED_ROOT` back on before future Tahoe updates.

**Recovering from `AppleKeyStore: sks timeout strike` after an unclean shutdown:**

* **Fixed in `4.0.0 beta 13` (`4.0.0.2013000`):** BridgePatcher now writes a 32-byte `BridgeVersion.bin` (version `15.16.0.0`) next to OpenCore and `boot.efi` when building OpenCore for T2 Macs, preventing the unclean-shutdown / dead-battery / SMC-reset `sks timeout strike` lockup. Rebuild and install OpenCore with `4.0.0 beta 13` or newer.
* On `4.0.0 beta 12` and earlier (or before rebuilding OpenCore), **boot native macOS Recovery (`⌘` + `R`, without OpenCore) and choose Apple menu › Restart.** No `nvram -c` or NVRAM reset (`⌥` + `⌘` + `P` + `R`) is needed, so your Wi-Fi, audio, and boot settings stay intact. Hold `⌥` (Option) and select **EFI Boot** if OpenCore does not start automatically afterward. OpenCore's own **Reset NVRAM** and **Shut Down** entries do not clear this wedged state. Only fall back to `nvram -c` in Recovery Terminal if plain Recovery boot and restart does not clear it.
* On some T2 MacBooks (such as `MacBookPro15,1`), deep sleep can occasionally trigger a BridgeOS power-state desync (`AppleSSM`) reboot on wake; investigation is ongoing.

If you want to help test or share results, please use [GitHub Discussions](https://github.com/bridgepatcher/BridgePatcher/discussions) or [r/BridgePatcher](https://www.reddit.com/r/BridgePatcher/).

### T1 security chip (Touch Bar MacBook Pro 2016–2017)

Starting with `4.0.0 beta 9` (`4.0.0.2009000`), BridgePatcher always enables T1 Touch ID support on macOS Tahoe for `MacBookPro13,2`, `MacBookPro13,3`, `MacBookPro14,2`, and `MacBookPro14,3`—no setting toggle is required.

Nine in-memory OpenCore kernel patches for the bundled `AppleKeyStore-Tahoe 1.2.0` and `AppleCredentialManager 1.0.0` fix the earlier Class C keystore conflicts so Touch ID, iCloud Keychain, iCloud Photos, admin password prompts, and Apple Watch Auto Unlock work together on Tahoe (hardware-verified on `MacBookPro14,3` with FileVault enabled). If you are upgrading from an earlier beta, rebuild and install OpenCore, reboot, then revert and reapply root patches.

### Audio support

macOS Tahoe no longer includes AppleHDA.kext, the driver used for built-in audio on Intel Macs. On affected Macs, BridgePatcher restores audio through the "Modern Audio" root patch, so make sure to run root patching after installing Tahoe. The iMac (2019) is the exception, see below.

#### iMac (2019): audio without root patching

Starting with BridgePatcher **4.0.0.2000003.3**, audio on the iMac (Retina 5K, 27-inch, 2019) and the iMac (Retina 4K, 21.5-inch, 2019) (`iMac19,1` and `iMac19,2`) is restored by OpenCore instead of the "Modern Audio" root patch. On these Macs the root patch could fail to install, or leave the Mac stuck at the "no entry" symbol after a restart.

When you build OpenCore for one of these iMacs, BridgePatcher adds [SimpleHDA](https://github.com/laobamac/SimpleHDA) by laobamac together with AppleALC (layout `alcid=7`), the method a community member [found and tested on an iMac19,2](https://github.com/orgs/bridgepatcher/discussions/315). Nothing on the system volume changes, so no root patching, Kernel Debug Kit or SIP change is needed for audio.

1. Update BridgePatcher to 4.0.0.2000003.3 or newer.
2. If the "Modern Audio" root patch is installed, revert root patches first. BridgePatcher keeps a working root patch and doesn't add SimpleHDA while it's installed, so that AppleHDA isn't loaded twice.
3. Make sure the Mac is connected to the internet, then build and install OpenCore.
4. Restart. If there's no sound, reset NVRAM once from the OpenCore boot picker.

::: tip Good to know

* SimpleHDA isn't bundled with BridgePatcher, because its license doesn't allow redistribution. It is downloaded from laobamac's GitHub releases while OpenCore is built, and only used if its checksum matches. Without an internet connection OpenCore is built without it, and the "Modern Audio" root patch stays available.
* AppleALC and SimpleHDA only load on macOS Tahoe, so older macOS versions you dual boot keep their native audio.
* It's on by default and can be turned off in OpenCore -> Extras -> "SimpleHDA Tahoe Audio". The setting is only shown when building for one of these iMacs.
* It has been reported working on the iMac19,2. The iMac19,1 is untested so far, so please share your results in the [discussion](https://github.com/orgs/bridgepatcher/discussions/315).

:::

### Dual socket CPUs with Mac Pro 2008 and Xserve 2008

As with macOS Sequoia, Tahoe used to panic on Mac Pro 2008 (MacPro3,1) and Xserve 2008 (Xserve2,1) with more than 4 cores, so older patcher versions disabled the additional cores.

BridgePatcher now fixes the CPU startup ordering in the kernel instead, so all cores are usable on Tahoe and when dual booting older macOS versions. No setting is needed.

### USB 1.1 (OHCI/UHCI) Support

For Penryn systems, pre-2013 Mac Pros and Xserve, USB 1.1 support was outright removed in macOS Ventura, therefore this applies all the way to Tahoe.
While USB 1.1 may seem unimportant, it handles many important devices on your system. These include:

* Keyboard and Trackpad for laptops
* IR Receivers
* Bluetooth

Refer to [the troubleshooting page](TROUBLESHOOT-HARDWARE.md#keyboard-mouse-and-trackpad-not-working-in-installer-or-after-update) on how to workaround this issue.


### Graphics support and issues

This build includes both Legacy Metal and non-Metal patches for macOS Tahoe, based on the upstream Dortania patches. Refer to the following links for more information about Legacy Metal and non-Metal support and their respective issues.

* [Legacy Metal](https://github.com/dortania/OpenCore-Legacy-Patcher/issues/1008)
* [Non-Metal](https://github.com/dortania/OpenCore-Legacy-Patcher/issues/108)

::: info AMD Vega on T2 Macs

Native Radeon Pro Vega 56 Metal 3 acceleration on the 5K display is hardware-verified on the iMac Pro (2017, `iMacPro1,1`) on macOS Tahoe with a sealed system volume. Vega 16/20 graphics on the MacBook Pro (15-inch, 2018 and 2019, `MacBookPro15,3`) have not yet been verified on hardware.

:::
