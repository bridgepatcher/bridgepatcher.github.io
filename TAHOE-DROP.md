# macOS Tahoe

<img width="1064" height="370" alt="macOS Tahoe" src="./images/macos-tahoe.png" />

*Here we are, the last for intel Macs*

macOS 26 Tahoe is the last major macOS release that Apple ships for Intel Macs. It drops a large number of Intel Macs, most of them with a T2 security chip, which makes it the main focus of BridgePatcher.

Support for macOS Tahoe in BridgePatcher is currently in **beta** (`4.0.0 beta 1` / `4.0.0.2001000`). Expect bugs, back up your data first, and please report issues on [GitHub Discussions](https://github.com/bridgepatcher/BridgePatcher/discussions).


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
| MacBook Pro (2008–2020) | `MacBookPro4,1` – `MacBookPro15,4`, `MacBookPro16,3` | `MacBookPro15,x` & `16,3` are T2 Macs (beta); `16,1`, `16,2`, `16,4` run Tahoe natively |
| Mac mini (2009–2018) | `Macmini3,1` – `Macmini8,1` | `Macmini8,1` is a T2 Mac (beta) |
| iMac (2007–2019) | `iMac7,1` – `iMac19,2` | `iMac20,1` / `20,2` run Tahoe natively |
| iMac Pro (2017) | `iMacPro1,1` | T2 Mac (beta); Vega GPU acceleration not provided |
| Mac Pro (2008–2013) | `MacPro3,1` – `MacPro6,1` | `MacPro7,1` runs Tahoe natively |
| Xserve (2008–2009) | `Xserve2,1` – `Xserve3,1` | Non-Metal root patches |

For Macs **without** a T2 chip, BridgePatcher can install macOS Tahoe and apply root patches, though some challenges remain (see below).

For **T2 Macs**, BridgePatcher (`4.0.0 beta 1` and newer) can install macOS Tahoe and boot it to the desktop. In-place upgrades over Sequoia are not working reliably yet—install to a **separate APFS volume** instead. See [T2 security chip](#t2-security-chip) below and [T2 Macs and macOS Tahoe](MODELS.md#t2-macs-and-macos-tahoe) for per-model notes.

## Non-functional features

On majority of patched Macs, iPhone Mirroring and Apple Intelligence won't be functional.

iPhone Mirroring requires T2 for attestation and Apple Intelligence requires an NPU only found in Apple Silicon, the patcher is unable to provide a fix for these as they're hardware requirements.

## Issues

* [T2 Security chip](#t2-security-chip)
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

The installation now completes as well, and unsupported T2 Macs boot to the desktop (including Software Update / Cryptex updates starting with `T2TahoeFixup 1.1.8` in `4.0.0 beta 1`). Expect bugs while work continues on remaining issues.

::: warning Separate APFS volume recommended
In-place upgrades over an existing macOS Sequoia volume are not working reliably yet on T2 Macs. Create a new APFS volume in Disk Utility (inside your existing container) to keep your Sequoia install intact, and back up important data before starting.
:::

**Wi-Fi and root patching on T2 Macs:**

* **`BCM4364` models (`MacBookPro15,1`, `MacBookPro15,2`, `MacBookPro15,3`, `Macmini8,1`, `iMacPro1,1`):** Wi-Fi, Bluetooth, and T2 audio work natively on stock Tahoe drivers (Vega GPU acceleration is still unavailable; see below). **Do not run Post-Install Root Patching** on these models so your Signed System Volume stays sealed.
* **`BCM4355` models (`MacBookAir8,1`, `MacBookAir8,2`):** Starting with `4.0.0 beta 1` (`4.0.0.2001000`), OpenCore restores Wi-Fi without touching the system volume using `T2WLANInjector`, `T2WLANHashstore`, and `T2TahoeFixup 1.1.8`. Run BridgePatcher with `--stage_t2_wifi_firmware` to copy verified Wi-Fi firmware from an existing macOS 12–15 installation into `/usr/local/share/firmware/wifi`.
* **`BCM4377b` models (`MacBookPro15,4`, `MacBookPro16,3`, `MacBookAir9,1`):** Wi-Fi firmware verification and testing are still in progress; Wi-Fi kexts are not yet injected for these models.

If you want to help test or share results, please use [GitHub Discussions](https://github.com/bridgepatcher/BridgePatcher/discussions).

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

::: warning AMD Vega on T2 Macs

Graphics acceleration for the AMD Vega GPUs in the iMac Pro (2017) and the Vega-equipped MacBook Pro (15-inch, 2018 and 2019) is currently not provided on Tahoe.

:::
