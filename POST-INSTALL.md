# Post-Installation

* [Booting without USB drive](#booting-without-usb-drive)
* [Booting seamlessly without Boot Picker](#booting-seamlessly-without-boot-picker)
* [SIP settings](#sip-settings)
  * [What is SIP?](#what-is-sip)
* [Applying Post Install Volume Patches](#applying-post-install-volume-patches)

## Booting without USB drive

Once you've installed macOS through OpenCore, you can boot up and go through the regular install process. To boot without the USB drive plugged in is quite simple:

* Download BridgePatcher
* Change the OpenCore settings (**OpenCore** in the main menu) as you'd like
* Build OpenCore again
* Install OpenCore to internal drive
* Reboot holding Option, and select the internal EFI

And voila! No more USB drive required.

If you're having issues with undetected internal disk, refer to [Internal disk missing when building OpenCore](TROUBLESHOOT-APP.md#internal-disk-missing-when-building-opencore) for troubleshooting.

## Booting seamlessly without Boot Picker

To do this, run BridgePatcher and click **OpenCore** in the main menu, then uncheck "Show OpenCore Boot Picker" on the **General** tab:


<div align="left">
             <img src="./images/OCLP-GUI-Settings-ShowPicker.png" alt="GUI Settings ShowPicker" width="600" />
</div>

Once you've toggled it off, build your OpenCore EFI once again and install to your desired drive. Now to show the OpenCore selector, hold down `ESC` (or `0` on Touch Bar Macs without a physical Esc key) while OpenCore starts, and release it once you see the cursor arrow at the top left.

## SIP settings

### What is SIP?

System Integrity Protection (SIP) is a macOS security feature, introduced in OS X El Capitan. It protects the parts of macOS that no app should change, even one running with administrator (root) rights:

* System files and folders such as `/System`, `/usr` (except `/usr/local`), `/bin`, `/sbin` and the apps that come with macOS can't be modified.
* Kernel extensions that aren't properly signed can't be loaded.
* Apps can't attach to Apple's system processes or inject code into them.
* Important NVRAM settings, such as the startup disk, are protected.

On a regular Mac, SIP is changed in macOS Recovery with `csrutil`. With OpenCore, SIP is set by the `csr-active-config` value in the OpenCore configuration, which is why changing SIP in BridgePatcher means rebuilding OpenCore. The value is a bitmask: each bit turns off one protection. To see the current state, run `csrutil status` in Terminal.

### SIP and root patching

SIP, or System Integrity Protection, needs to be lowered on systems where root patching is required to patch data on disk. This will vary between OS versions and the model in question. 

BridgePatcher by default will determine the proper SIP options for the OS version and Mac model, in most cases the user has no need to touch these settings.

:::warning

If you're unsure whether you should change the SIP settings, leave them as-is. Systems where you have already ran the Post Install Root Patching cannot enable SIP without potentially breaking the current install.

:::

::: danger Never disable SIP just because a stranger told you to

If someone on the internet (in a Discord server, a forum, a YouTube comment or a direct message) tells you to set SIP to `0xFFF`, or to "fully disable SIP", so that an app will run, and can't explain why that app needs it, **treat the app as likely malware.**

`0xFFF` turns off every SIP protection at once. Ordinary apps don't need SIP lowered at all. Legitimate tools that do need it, like BridgePatcher, tell you exactly which protections they lower and why. Malware asks for it because with SIP off it can change system files, load its own kernel extensions and hide itself from you.

If you have already done it: don't run that app, set SIP back to BridgePatcher's default on the **Security** tab of the OpenCore settings, rebuild OpenCore, and ask in BridgePatcher's [Discussions](/discussions/) if you're unsure whether your Mac is affected.

:::

| SIP Enabled | SIP Lowered (BridgePatcher default) | SIP Disabled |
| :--- | :--- | :--- |
| ![](./images/OCLP-GUI-Settings-SIP-Enabled.png) | ![](./images/OCLP-GUI-Settings-SIP-Root-Patch.png) | ![](./images/OCLP-GUI-Settings-SIP-Disabled.png) |


The guide in the dropdown below explains how the SIP settings work in BridgePatcher, where lowered SIP is needed and where full SIP could be enabled.

::: details Configuring SIP manually (click to expand)

SIP settings can be accessed by clicking **OpenCore** in the main menu and opening the **Security** tab shown in the images. To change SIP settings, make the changes here, then click **Install OpenCore** to rebuild OpenCore. On T2 Macs (`4.0.0 beta 9` and newer), SIP is adjustable here as well: BridgePatcher defaults to `0x803` (`ALLOW_UNAUTHENTICATED_ROOT`, required so macOS Tahoe installs and updates do not fail with Error -81), and **Reset SIP** restores `0x803`. If you enable full SIP (`0x0`) after installing Tahoe, turn `ALLOW_UNAUTHENTICATED_ROOT` back on before installing future Tahoe updates.

In the cases where SIP can be enabled, manually enabling it is needed. 

Easiest way to check whether you can fully enable SIP is under **macOS Configuration → Root Patching**: if it tells you your system doesn't need patches (or you don't install the patches e.g. in case you don't need WiFi on a Mac Pro with upgraded GPU running Monterey) then it is safe to assume full SIP can be enabled.

**Ventura and newer**

All unsupported systems require lowered SIP.

**Monterey**

Majority of unsupported systems from 2013 onward can enable full SIP.

Pre-2012 systems, also known as "non-Metal", as well as NVIDIA Kepler and Intel HD 4000 GPUs require lowered SIP. Mac Pros also require lowered SIP for stock WiFi cards and stock GPUs (due to root patching) but if you do not need WiFi (or you plan to upgrade it) and you're running on an upgraded GPU, there is no need for root patching and as such SIP can be fully enabled.

**Big Sur**

All Metal capable systems from 2012 onward (incl. NVIDIA Kepler and Intel HD 4000) as well as Mac Pros with upgraded GPU can run with full SIP enabled. 
Non-Metal systems still require lowered SIP.

:::

## Applying Post Install Volume Patches

::: tip T2 Macs on macOS Tahoe
Unsupported T2 Macs whose Wi-Fi, graphics, and T2 audio already work on stock Tahoe drivers (`BCM4364` models: `MacBookPro15,1`, `15,2`, `15,3`, `Macmini8,1`, `iMacPro1,1`) or through SSV-safe firmware staging (`BCM4355` models: `MacBookAir8,1`, `8,2`; `BCM4377b` models: `MacBookAir9,1`, `MacBookPro15,4`, `16,3` via **Stage T2 Wi-Fi Firmware** → **Fetch from Apple (~60 MB)** or **Choose Installer...**) do **not** need Post-Install Root Patching. Skipping root patches keeps the Signed System Volume sealed. See [macOS Tahoe: T2 security chip](TAHOE-DROP.md#t2-security-chip) for details.
:::

Post Install Volume Patches, sometimes also called root patches, are patches that have to be installed to disk for some older Macs to gain back functionality.

These patches include things such as:

- Graphics drivers
- WiFi drivers
- Bluetooth drivers
- Touchbar / T1 drivers
- Built-in camera (iSight) drivers
- USB 1.1 drivers
- Other patches for compatibility with older drivers

BridgePatcher will automatically root patch your system if the USB install media was created within BridgePatcher and the proper model was selected before installer creation. If you did not use BridgePatcher to create the USB drive or autopatching failed, you will need to download BridgePatcher manually and install root patches, since the application will be missing if autopatching wasn't successful.

**Root patches will be wiped by macOS updates and have to be reinstalled after each update.** BridgePatcher will prompt to install these patches after macOS updates or whenever patches are not detected on the system. The USB installer method can also be used to install future updates, utilizing the autopatching process and avoiding the manual patching which is required when updating through System Settings.

Under **macOS Configuration → Root Patching**, you can see whether applicable patches have been installed, including the date and version the system was root patched with.

::: warning Important

In some cases BridgePatcher may require packages to be obtained from the internet, such as KDK or MetallibSupportPkg if they do not already exist on the system. In these cases BridgePatcher may only install the WiFi driver on first patch run to ensure you can connect to the internet, which means no graphics acceleration 
after reboot. 

Root patching has to be ran again manually to install the rest of the required patches after internet connection is established to obtain the required packages. You can also utilize Ethernet, which should ensure that all patches will be installed at once.

[Check the affected systems and GPUs from below.](#packages-requiring-networking)

:::

:::warning

If you need to use Migration Assistant to bring over data to your new macOS install, [refer to the guide to do so here.](TIMEMACHINE.md)

:::

| Automatic install prompt | Patching Finished |
| :--- | :--- |
| ![](./images/OCLP-GUI-root-patch-update.png)<br>*Screenshot: Dortania's OpenCore Legacy Patcher documentation, with the app name and icon changed to BridgePatcher's.* | ![](./images/OCLP-GUI-Root-Patch-Finished.png)<br>*Screenshot: Dortania's OpenCore Legacy Patcher documentation, with the window title changed to BridgePatcher.* |

You can install and revert Root Patching manually from the app. 

### Packages requiring networking

#### MetallibSupportPkg

Required for Ivy Bridge, Haswell and NVIDIA Kepler based systems (3802) running Sequoia or newer. You can download it manually from the following link: 

* [MetallibSupportPkg](https://github.com/dortania/MetallibSupportPkg/releases)

**Make sure the build matches exactly the OS version you're using.**

::: details Full GPU model list requiring MetallibSupportPkg (click to expand)

* NVIDIA
    * Kepler (GTX 600 - 700 series, Quadro K-series)
* Intel
   * Ivy Bridge (HD 4000 series)
   * Haswell (Iris/HD 4000-5000 series)
 
:::
 
#### KDK / Kernel Debug Kit

Macs with AMD Legacy GCN GPUs (ie. Metal) running Ventura or newer require Apple's Kernel Debug Kit to start root patching. You can manually download the KDK from the following link:

* [KDKSupportPkg](https://github.com/dortania/KdkSupportPkg/releases)

Grab the Kernel Debug Kit whose version is closest to the OS you installed and install it to the machine.

:::details Macs and GPUs requiring KDK (click to expand)

GPUs:
* Radeon HD 7000 series
* Radeon R9 series
* FirePro D300/D500/D700

Mac models with GCN GPUs:
* iMac 2014 - 2015 (iMac15,1 - 17,1)
* Mac Pro 2013 (MacPro6,1)
* MacBook Pro 2015 15", dGPU version (MacBookPro11,5)

Upgraded Macs:
* Mac Pro 2008 - 2012 (MacPro3,1 - 5,1) if upgraded with AMD GCN GPU.
* iMac 2009 - 2011 (iMac10,1 - 12,1) if upgraded with AMD GCN GPU.

:::

### Other information

Below entries represent GPUs no longer natively supported, ie. requiring root volume patching with BridgePatcher:

:::details GPUs requiring patching in different macOS versions

AMD Navi (RX 5000 - 6000 series) GPUs are non-functional in Mac Pro 2008 to 2012 using Ventura and newer due to lack of AVX2 support.

**Ventura/Sonoma/Sequoia**

* NVIDIA:
  * Tesla (8000 - 300 series)
  * Kepler (600 - 800 series)
* AMD:
  * TeraScale (2000 - 6000 series)
  * GCN 1-3 (7000 - R9 series)
  * Polaris (RX 4xx/5xx series, if CPU lacks AVX2)
* Intel:
  * Iron Lake
  * Sandy Bridge (2000 - 3000 series)
  * Ivy Bridge (4000 series)
  * Haswell (4400, 4600, 5000 series)
  * Broadwell (6000 series)
  * Skylake (500 series)

**Monterey**

* NVIDIA:
  * Tesla (8000 - 300 series)
  * Kepler (600 - 800 series)
* AMD:
  * TeraScale (2000 - 6000 series)
* Intel:
  * Iron Lake
  * Sandy Bridge (2000 - 3000 series)
  * Ivy Bridge (4000 series)


**Big Sur**

* NVIDIA:
  * Tesla (8000 - 300 series)
* AMD:
  * TeraScale (2000 - 6000 series)
* Intel:
  * Iron Lake
  * Sandy Bridge (2000 - 3000 series)

:::

:::details Wireless Cards requiring patching in macOS Monterey

* Broadcom:
  * BCM94328
  * BCM94322
* Atheros

:::
