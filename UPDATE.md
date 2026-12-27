# Updating

This guide explains how to get fully up to date application, bootloader and patches.

## Updating the application, OpenCore and patches

When you open the app, it checks for a newer version. If an update is detected, the app downloads and installs it automatically, no confirmation needed.

* You can also check for updates at any time with the `Check for updates` button in `Settings -> App`.
* Automatic updates are disabled when running the app from source or on special builds.

[You can also manually download the latest release here.](https://github.com/bridgepatcher/BridgePatcher/releases)

After the app updates, BridgePatcher updates OpenCore automatically by default and notifies you once the EFI partition has been updated (restart your Mac for the updated OpenCore to take effect), and only asks before restarting for root patches. You can turn off automatic OpenCore or root patch updates in `Settings -> App` (*Turn Off Auto OpenCore Updates* / *Turn Off Auto Root Patch Updates*).

* When automatic patch updates are turned off, the app asks whether you want to update OpenCore and root patches:
  * If you do not need to change any settings, click "Yes" and follow the prompt to update OpenCore and root patches.
  * If you want to change settings first, select "No", adjust your settings, then manually rebuild OpenCore (**OpenCore → Install OpenCore**) and install root patches (**macOS Configuration → Root Patching**). Some updates are security-only fixes where rebuilding OpenCore may not change anything.

### Automatic OpenCore EFI backups

Before BridgePatcher overwrites an existing OpenCore installation on an EFI partition (on both T2 and non-T2 Macs), it automatically archives the previous `EFI/OC`, `System`, `boot.efi`, and `BridgeVersion.bin` files to:

```text
~/Library/Application Support/albert-mueller/BridgePatcher/EFI-Backups/
```

Each backup is saved as `EFI-Backup_<disk>_<model>_v<version>_<timestamp>.zip`, and BridgePatcher keeps the 5 most recent archives automatically. If a newly installed OpenCore build fails to boot, extract your previous backup ZIP and copy `EFI` and `System` (plus `boot.efi` and `BridgeVersion.bin` if present) onto a FAT32 USB flash drive, then hold `⌥` (Option) at startup and choose **EFI Boot** for the USB drive to boot with your prior working EFI. On the 10 Tahoe-dropped T2 Macs, you can also boot a [per-model USB recovery EFI](./T2.md#usb-recovery-efis-for-existing-tahoe-installs) from the BridgePatcher Releases page.

| Update available (with auto updates turned off) | App update success, patch update question |
| :--- | :--- |
| <img src="./images/OCLP_Update_Available.png" alt="Update Available" width="500" /> | <img src="./images/OCLP_Update_Successful.png" alt="Update Successful" width="400" /> | 


#### Checking BridgePatcher and OpenCore versions

To check what version of OpenCore bootloader and the Patcher you're currently running, open the BridgePatcher application and navigate to `Settings -> Statistics` and look for "Booted Information". Alternatively you can check the version from Terminal using the following commands.

Check the status and version of root patches under `macOS Configuration -> Root Patching`.

```bash
# OpenCore Version
nvram 4D1FDA02-38C7-4A6A-9CC6-4BCCA8B30102:opencore-version
# Patcher Version
nvram 4D1FDA02-38C7-4A6A-9CC6-4BCCA8B30102:BridgePatcher-Version
# Patcher Version (EFI built by a version from before the rename to BridgePatcher)
nvram 4D1FDA02-38C7-4A6A-9CC6-4BCCA8B30102:OCLP-Version
```


| Version in app | Version in Terminal |
| :--- | :--- |
| <img src="./images/OCLP_Booted_Version.png" alt="Build start" width="600" /> | <img src="./images/oclp-version.png" alt="BridgePatcher version" width="900" /><br>*Screenshot: Dortania's OpenCore Legacy Patcher documentation.* |


## Preparing BridgePatcher for macOS update

It is usually recommended to be on the latest BridgePatcher version for macOS updates. This part details how to prepare BridgePatcher for latest update.

### Major upgrades 

This part is for major upgrades, such as `Sonoma (14)` -> `Sequoia (15)`

1. Make sure the BridgePatcher app is up to date. 
2. After app has updated, rebuild OpenCore to the internal disk to update the bootloader. 
   * You can also update root patches but this part is optional in this stage, as they will be wiped by the update.
2. Download the macOS version you want and create an installer USB drive using BridgePatcher as detailed in the original [Creating macOS Installers](INSTALLER.md) guide, then follow the [Booting OpenCore and macOS](BOOT.md) guide boot to into the installer on your USB drive.
3. Start macOS installation and follow the process, do not use Disk Utility if you don't want to wipe your disk.
4. After installation, reinstall [root patches](POST-INSTALL.md#applying-post-install-volume-patches).

**Note:** Major upgrades may work using System Settings but on Macs with USB1.1, this is absolutely not recommended as after the install is done, you'll have your USB not functioning at all. On all models, it's okay to update via System Settings and you shouldn't face issues as the patches get overriden by macOS during the upgrade anyways.

### Minor updates

This part is for minor updates, which are also called the "dot updates". Such as `12.x`, `13.x` etc.

1. Make sure the BridgePatcher app is up to date. 
2. Rebuild OpenCore to the internal disk to update the bootloader. 
   * You can also update root patches but this part is optional in this stage, as they will be wiped by the update.
3. Start update from System Settings.
    * If your system requires [KDKSupportPkg](POST-INSTALL.md#kdk-kernel-debug-kit), BridgePatcher will start downloading it automatically as long as you are connected to the internet and have the [background process](PROCESS.md) enabled.
4. Once installed, go into BridgePatcher app and reinstall [root patches](POST-INSTALL.md#applying-post-install-volume-patches).

::: warning Important

Some systems on Sequoia require [MetallibSupportPkg](POST-INSTALL.md#metallibsupportpkg) during root patching after an update, which requires internet connection to download. If BridgePatcher doesn't see internet connection, it will first offer a patch for WiFi only. You will have to reboot, connect to the internet and rerun root patching for the rest of the patches.

:::





