# Booting, installer and other issues

#### Booting

* [Stuck on `This version of Mac OS X is not supported on this platform` or (🚫) Prohibited Symbol](#stuck-on-this-version-of-mac-os-x-is-not-supported-on-this-platform-or-🚫-prohibited-symbol)
* [Cannot boot macOS without the USB](#cannot-boot-macos-without-the-usb)
* [Infinite Recovery OS Booting](#infinite-recovery-os-booting)
* [Stuck on boot after root patching](#stuck-on-boot-after-root-patching)
* [Booting Recovery through BridgePatcher](#booting-recovery-through-bridgepatcher)
* [T2 Mac stuck on AppleKeyStore timeout (`sks timeout strike`)](#t2-mac-stuck-on-applekeystore-timeout-sks-timeout-strike)
* [T2 Mac rejects password in GUI prompts or iCloud on Tahoe](#t2-mac-rejects-password-in-gui-prompts-or-icloud-on-tahoe)
* [Black Screen on MacBookPro11,3 in macOS Monterey](#black-screen-on-macbookpro11-3-in-macos-monterey)

#### Installer

* [T2 Mac says "not compatible with this Mac" when opening `Install macOS Tahoe.app`](#t2-mac-says-not-compatible-with-this-mac-when-opening-install-macos-tahoe-app)
* [Stuck on hard disk selection with greyed out buttons in installer](#stuck-on-hard-disk-selection-with-greyed-out-buttons-in-installer)
* [Installer fails with "an error occurred preparing the software update"](#installer-fails-with-an-error-occurred-preparing-the-software-update)
* [Stuck on "Less than a minute remaining..."](#stuck-on-less-than-a-minute-remaining)
* [Stuck on "Your Mac needs a firmware update"](#stuck-on-your-mac-needs-a-firmware-update)

#### Other

* [Reboot when entering Hibernation (`Sleep Wake Failure`)](#reboot-when-entering-hibernation-sleep-wake-failure)
* [Volume Hash Mismatch Error in macOS Monterey](#volume-hash-mismatch-error-in-macos-monterey)
* [Cannot Disable SIP in recoveryOS](#cannot-disable-sip-in-recoveryos)


## Stuck on `This version of Mac OS X is not supported on this platform` or (🚫) Prohibited Symbol

This means macOS has detected an SMBIOS it does not support. To resolve this, ensure you're booting OpenCore **before** the macOS installer in the boot picker. Reminder that the option will be called `EFI Boot`.

Once you've booted OpenCore at least once, your hardware should now auto-boot it until either an NVRAM reset occurs, or you remove the drive with OpenCore installed.

However, if the 🚫 Symbol only appears after the boot process has already started (the bootscreen appears/verbose boot starts), it could mean that your USB drive has failed to pass macOS' integrity checks. To resolve this, create a new installer using a different USB drive (preferably of a different model.)

## Cannot boot macOS without the USB

By default, BridgePatcher won't install OpenCore onto the internal drive itself during installs.

After installing macOS, BridgePatcher should automatically prompt you to install OpenCore onto the internal drive. However, if it doesn't show the prompt, you'll need to either [manually transfer](https://dortania.github.io/OpenCore-Post-Install/universal/oc2hdd.html) OpenCore to the internal drive's EFI or click **OpenCore** in the main menu, then **Install OpenCore** again and select your internal drive.

Reminder that once this is done, you'll need to select OpenCore in the boot picker again for your hardware to remember this entry and auto boot from then on.

## Infinite Recovery OS Booting

With BridgePatcher, we rely on Apple Secure Boot to ensure OS updates work correctly and reliably with Big Sur. However this installs NVRAM variables that will confuse your Mac if not running with OpenCore. To resolve this, simply uninstall OpenCore and [reset NVRAM](https://support.apple.com/en-mide/HT201255).

* Note: Machines with modified root volumes will also result in an infinite recovery loop until integrity is restored.

## Stuck on boot after root patching

**Applies to macOS Monterey and newer. Big Sur does not support snapshot reversion.**

Boot into recovery by pressing space when your disk is selected on the BridgePatcher bootpicker (if you have it hidden, hold ESC while starting up)

* **Note:** If your disk name is something else than "Macintosh HD", make sure to change the path accordingly. You can figure out your disk name by typing `ls /Volumes`.

Go into terminal and first mount the disk by typing
```sh
mount -uw "/Volumes/Macintosh HD"
```
Then revert the snapshot
```sh
bless --mount "/Volumes/Macintosh HD" --bootefi --last-sealed-snapshot
```
Now we're going to clean the /Library/Extensions folder from offending kexts while keeping needed ones.

Run the following and **make sure to type it carefully**

::: warning
If you have **FileVault 2 enabled**, you will need to mount the Data volume first. This can be done in Disk Utility by locating your macOS volume name, selecting its Data volume, and selecting the Mount option in the toolbar.
:::

```sh
cd "/Volumes/Macintosh HD - Data/Library/Extensions" && ls | grep -v "HighPoint*\|SoftRAID*" | xargs rm -rf
```

Then restart and now your system should be restored to the unpatched snapshot and should be able to boot again.

## Booting Recovery through BridgePatcher

Booting into Recovery through the regular key combination (cmd+r) will result in a "no entry" screen, due to the checks detecting an unsupported Mac. 

To access Recovery, you will have to boot it through OpenCore using the bootpicker. By default, the patcher will try to hide extra boot options such as recovery from the user. To make them appear, press the `Spacebar` key while inside OpenCore's bootpicker to list all boot options and select recovery for the corresponding OS version.

## T2 Mac stuck on AppleKeyStore timeout (`sks timeout strike`)

Starting in `4.0.0 beta 13` (`4.0.0.2013000`), BridgePatcher fixes this permanently on T2 Macs by writing a 32-byte `BridgeVersion.bin` (version `15.16.0.0`) next to OpenCore and `boot.efi` when building OpenCore. Rebuild and install OpenCore with `4.0.0 beta 13` or newer.

On `4.0.0 beta 12` and earlier (or before rebuilding OpenCore), an unclean shutdown (forced power-off, freeze, kernel panic, or empty battery) can leave the T2 Secure Enclave keystore locked so the next boot logs `AppleKeyStore: sks timeout strike 1..20` and panics or shuts down:

1. Shut down, power the Mac back on, and hold `⌘` + `R` to start **native macOS Recovery** directly (without OpenCore).
2. Once Recovery finishes loading, simply choose **Apple menu › Restart**—you do **not** need to run `nvram -c` or reset NVRAM (`⌥` + `⌘` + `P` + `R`), so your Wi-Fi, audio, and boot settings stay intact.
3. If OpenCore does not start automatically afterward, hold `⌥` (Option) at power-on, select **EFI Boot**, and boot Tahoe.

Note that OpenCore's own **Reset NVRAM** and **Shut Down** entries do not clear this wedged state. Only if booting native Recovery and restarting does not clear it (for example leftover NVRAM keys from an older BridgePatcher build), boot native Recovery again, save `nvram -p` in **Utilities › Terminal** (redacting iCloud/Bluetooth tokens if sharing), run `nvram -c`, and restart. If you have a natively supported macOS installed (such as Sequoia), booting it from Apple's `⌥` boot menu and choosing **Shut Down** at the login screen also resets the T2 state.

## T2 Mac rejects password in GUI prompts or iCloud on Tahoe

If you can log in and run `sudo` in Terminal on a T2 Mac running macOS Tahoe, but GUI authorization dialogs, System Settings, iCloud sign-in, or Touch ID reject your password (or iPhone Mirroring reports that no Mac password is set), your T2 chip is likely still running an outdated `bridgeOS` firmware (older than `22P` / `22.16`) from an older macOS version (for example upgrading directly from macOS 10.15 Catalina through early macOS 14 Sonoma).

1. Check your current T2 firmware version in Terminal:

   ```sh
   system_profiler SPiBridgeDataType
   ```

2. Update the T2 `bridgeOS` firmware to the latest version using either method:
   * **Native macOS update/install:** Install or update natively to **macOS 15 Sequoia** (or to the latest **macOS 14 Sonoma** `14.7+` / `14.8+` security update on `MacBookAir8,1` and `MacBookAir8,2`, which cap at Sonoma) — for example via System Settings › Software Update, the Mac App Store, or `⌥` + `⌘` + `R` Internet Recovery — so Apple updates `bridgeOS` to `22P...` or newer.
   * **DFU Revive:** Flash the latest `bridgeOS` firmware onto the T2 Mac in DFU mode from a second Mac using Apple Configurator or Finder without erasing the internal SSD (avoid DFU Restore unless you intentionally want to wipe the Mac).
3. Re-check **Startup Security Utility** (`No Security` and external boot enabled if reset by a restore) and boot or reinstall macOS Tahoe through BridgePatcher.

## Black Screen on MacBookPro11,3 in macOS Monterey

Due to Apple dropping NVIDIA Kepler support in macOS Monterey, [MacBookPro11,3's GMUX has difficulties switching back to the iGPU to display macOS correctly.](https://github.com/dortania/OpenCore-Legacy-Patcher/issues/522) To work-around this issue, boot the MacBookPro11,3 in Safe Mode and once macOS is installed, run BridgePatcher's Post Install Root Patches to enable GPU Acceleration for the NVIDIA dGPU.

* Safe Mode can be started by holding `Shift` + `Enter` when selecting macOS Monterey in BridgePatcher's Boot Menu.

## T2 Mac says "not compatible with this Mac" when opening `Install macOS Tahoe.app`

Launching `Install macOS Tahoe.app` directly from inside macOS Sequoia or Sonoma on a Tahoe-dropped T2 Mac fails with *"not compatible with this Mac"* by design. `T2TahoeFixup` intentionally sets `MinKernel 25.0.0` (dormant below Darwin 25 / Tahoe) so native Sequoia or Sonoma dual-boots keep authentic hardware identity.

Create bootable install media (a 32 GB USB drive via BridgePatcher, or an optional temporary 20 GB+ `JHFS+` internal partition) and boot **EFI Boot** → **Install macOS Tahoe** through OpenCore instead. See [Instructions for T2 Macs](T2.md) for the full steps.

## Stuck on hard disk selection with greyed out buttons in installer

Switch installer language to English. If the language selector doesn't show up, [reset NVRAM](https://support.apple.com/en-mide/102603) and boot into the installer again.

You can switch back to different language once macOS has installed.

## Installer fails with "an error occurred preparing the software update"

This issue can be faced in the second phase of the installer with black background and Apple logo, cause of this issue is unknown. To possibly resolve this issue, keep rebooting into 'macOS Installer' (the second phase) multiple times until it ultimately goes through.

## Stuck on "Less than a minute remaining..."

A common area for systems to get "stuck", namely for units that are missing the `AES` CPU instruction/older mobile hardware. During this stage, a lot of heavy cryptography is performed, which can make systems appear to be stuck. In reality they are working quite hard to finish up the installation.

Because this step can take a few hours or more depending on drive speeds, be patient at this stage and do not manually power off or reboot your machine as this will break the installation and require you to reinstall. If you think your system has stalled, press the Caps Lock key. If the light turns on, your system is busy and not actually frozen.

## Stuck on "Your Mac needs a firmware update"

Full error: "Your Mac needs a firmware update in order to install to this Volume. Please select a Mac OS Extended (Journaled) volume instead."

This error occurs when macOS determines that the current firmware does not have full APFS support. To resolve this, click **OpenCore** in the main menu, go to the **SMBIOS** tab, set "SMBIOS Spoof Level" to "Moderate" or higher and install OpenCore again. This will ensure that the firmware reported will show support for full APFS capabilities.


## Reboot when entering Hibernation (`Sleep Wake Failure`)

[Known issue on some models](https://github.com/dortania/Opencore-Legacy-Patcher/issues/72), a temporary fix is to disable Hibernation by executing the following command in the terminal:

```
sudo pmset -a hibernatemode 0
```

## Volume Hash Mismatch Error in macOS Monterey

A semi-common popup some users face is the "Volume Hash Mismatch" error:

<p align="left">
<img src="./images/Hash-Mismatch.png">
</p>

*Screenshot: Dortania's OpenCore Legacy Patcher documentation.*

What this error signifies is that the OS detects that the boot volume's hash does not match what the OS is expecting, this error is generally cosmetic and can be ignored. However if your system starts to crash spontaneously shortly after, you'll want to reinstall macOS fresh without importing any data at first.

* Note that this bug affects native Macs as well and is not due to issues with unsupported Macs: [OSX Daily: “Volume Hash Mismatch” Error in MacOS Monterey](https://osxdaily.com/2021/11/10/volume-hash-mismatch-error-in-macos-monterey/)

Additionally, it can help to set "FeatureUnlock" to "Partial" or "Disabled" in OpenCore -> Advanced as this tool can be strenuous on systems with weaker memory stability.


## Cannot Disable SIP in recoveryOS

With BridgePatcher, the patcher will always overwrite the current SIP value on boot to ensure that users don't brick an installation after an NVRAM reset. However, for users wanting to disable SIP entirely, this can be done easily.

Open BridgePatcher, click **OpenCore** in the main menu, go to the **Security** tab and toggle the bits you need disabled from SIP (on T2 Macs in `4.0.0 beta 9` and newer, SIP defaults to `0x803` for Tahoe updates and can also be adjusted here):

| SIP Enabled | SIP Lowered (Root Patching) | SIP Disabled |
| :--- | :--- | :--- |
| ![](./images/OCLP-GUI-Settings-SIP-Enabled.png) | ![](./images/OCLP-GUI-Settings-SIP-Root-Patch.png) | ![](./images/OCLP-GUI-Settings-SIP-Disabled.png) |



