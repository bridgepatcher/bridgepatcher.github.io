# Creating macOS Installers

This document is centered around downloading and writing the macOS installer to a USB drive. If you're planning to install macOS on another system than the one you're currently running, it is recommended to choose the Mac model with the **Model** button in the main menu now before proceeding, so that automatic root patching works correctly later on.

* Note: A 32GB drive is recommended, later versions of Sonoma and Sequoia cannot fit installer and patches to a 16GB disk. 16GB drive may work for older versions.

Before proceeding, please read the application and macOS installer creation requirements [from the FAQ.](FAQ.md#application-requirements) Newer macOS versions require you to be on a newer base OS before you can create an installer, due to requirements of Apple's `createinstallmedia` tool BridgePatcher uses as its backbone.


## Downloading the installer

To start off, you'll want to grab the app:

* [BridgePatcher Release Apps](https://github.com/bridgepatcher/BridgePatcher/releases)

Once downloaded, open the app and you should be greeted by the main menu. 

First, we'll want to select the "Create macOS Installer" button. This will present you with 2 options.

For this example, we'll assume you'll need an installer. Select the "Download macOS installer" to get you a list of installers. Click to download the version you want.

| Main menu | Installer creation menu | Available installers |
| :--- | :--- | --- |
| ![BridgePatcher GUI Main Menu](./images/OCLP-GUI-Main-Menu.png) | ![BridgePatcher GUI Installer Create Installer Menu](./images/OCLP-GUI-Create-Installer-Menu.png) | ![BridgePatcher GUI Installer Download Listed Products](./images/OCLP-GUI-Installer-Download-Listed-Products.png) |


## Creating the installer

Once the download is finished, you can proceed to write the installer onto a USB drive.

* Note: The entire USB drive will be formatted

::: info T2 Macs installing macOS Tahoe
On Tahoe-dropped T2 Macs, always boot the macOS Tahoe installer from bootable install media via OpenCore (`EFI Boot`). Do not open `Install macOS Tahoe.app` directly from inside macOS Sequoia or Sonoma: `T2TahoeFixup` intentionally sets `MinKernel 25.0.0` so native Sequoia/Sonoma dual-boots retain authentic hardware identity, which causes the installer app to report that the update is not compatible with this Mac when opened under Darwin 24. See [Instructions for T2 Macs](./T2.md) for the full steps, including an optional temporary internal HFS+ partition method if you do not have a USB drive.
:::

| Select Downloaded Installer | Select disk to format |
| :--- | :--- |
| <img src="./images/OCLP-GUI-Installer-Select-Local-Installer.png" alt="Select local installer" width="600" /> | <img src="./images/OCLP-GUI-Installer-Format-USB.png" alt="Select disk to format" width="600" /> |


Now the patcher will start the installer flashing!

| Flashing | Success Prompt | Finished Flashing |
| :--- | :--- | :--- |
| ![](./images/OCLP-GUI-Installer-Flashing-Process.png) | ![](./images/OCLP-GUI-Installer-Sucess-Prompt.png)<br>*Screenshot: Dortania's OpenCore Legacy Patcher documentation.* | ![](./images/OCLP-GUI-Installer-Finished-Script.png) |

::: tip Next step
Once finished, head to [Building and installing OpenCore](./BUILD.md).
:::
