# Installing Windows

Modern Windows supports two boot modes: **UEFI** and **Legacy BIOS (CSM)**. Which mode and installation method you should use depends on your Mac's age, GPU, and whether you are installing Windows 10 or Windows 11.

* **OpenCore Boot Picker:** Only **UEFI** Windows installations appear in OpenCore's Boot Picker. **Legacy BIOS** Windows must be started from your Mac's native boot picker (hold `⌥` Option at startup).
* **Windows 11 firmware requirement:** Windows 11 **officially requires UEFI** (along with TPM 2.0 and Secure Boot, which need a setup bypass on unsupported Macs). Installing Windows 11 in Legacy BIOS mode works only unofficially via third-party workarounds and is not supported by Microsoft.

## Which method should I use?

| Method | Best for | Boot picker | Complexity |
| :--- | :--- | :--- | :--- |
| [Boot Camp Assistant](#method-1-boot-camp-assistant-recommended) | Macs with native Windows 10 Boot Camp support (2015–2020 Macs, including T2 Macs) | OpenCore (2015+ UEFI) or Mac `⌥` picker | Easiest |
| [UEFI without Boot Camp](#method-2-uefi-mode-without-boot-camp) | 2011+ Macs where Boot Camp isn't available, or direct Windows 11 installs | OpenCore Boot Picker | Moderate |
| [Legacy BIOS (CSM) mode](#method-3-legacy-bios-csm-mode) | 2008–2010 NVIDIA Tesla Macs, 2011 Intel HD 3000 Macs (`iMac12,x`), and pre-2011 Macs where UEFI breaks GPU/audio | Mac native `⌥` Option picker only | Moderate |

::: warning Keep OpenCore safe on shared drives
If macOS and Windows share the same internal drive and you boot Windows in UEFI mode through OpenCore, create a separate **200 MB MS-DOS (FAT)** partition in Disk Utility and install OpenCore there. That prevents Windows updates from overwriting OpenCore in the main EFI partition.
:::

## Method 1: Boot Camp Assistant (recommended)

If your Mac natively supports Windows 10 in **Boot Camp Assistant** (for example, 2015–2020 Intel Macs including T2 Macs), this is the simplest route:

1. Download the 64-bit [Windows 10 ISO from Microsoft](https://www.microsoft.com/en-ca/software-download/windows10ISO).
2. Open **Boot Camp Assistant** in macOS (`/Applications/Utilities/Boot Camp Assistant.app`), pick your ISO and partition size, and follow the on-screen steps. Boot Camp handles partitioning, boot setup, and Apple's Windows drivers automatically.
3. If macOS and Windows share one drive and Windows replaces OpenCore as the default EFI boot entry, reopen BridgePatcher in macOS and reinstall OpenCore (ideally to a dedicated 200 MB FAT32 partition).
4. Want **Windows 11** instead? You can either install Windows 10 via Boot Camp and upgrade in-place with a TPM/CPU bypass, or use [Method 2](#method-2-uefi-mode-without-boot-camp) below.

## Method 2: UEFI mode without Boot Camp

Use this method if your Mac does not support Boot Camp Assistant for Windows 10/11, or if you want a direct UEFI install of Windows 10 or Windows 11 that boots through OpenCore.

### Hardware recommended for UEFI Windows

* 2015 MacBook or newer (`MacBook8,x`+)
* 2011 MacBook Air or newer (`MacBookAir4,x`+)
* 2011 MacBook Pro or newer (`MacBookPro8,x`+)
* 2011 Mac mini or newer (`Macmini5,x`+)
* 2009* Mac Pro or newer (`MacPro4,1`+), upgraded GPU preferred
* 2010 iMac or newer (`iMac11,x`+), upgraded GPU preferred
* 2009* Xserve (`Xserve3,1`), upgraded GPU preferred

*\*`MacPro4,1`, `MacPro5,1`, and `Xserve3,1` require the DISM fallback and `EFI\Boot` cleanup below to avoid installer errors and NVRAM corruption.*

::: warning Older GPUs that break in UEFI mode
Macs with **2008–2010 NVIDIA Tesla GPUs** cannot run UEFI Windows with GPU drivers (black screen), and **2011 Intel HD 3000 Macs** (`iMac12,x`) bluescreen unless the iGPU is disabled. Use [Method 3: Legacy BIOS (CSM) mode](#method-3-legacy-bios-csm-mode) on those machines.
:::

### Step 1: Prepare your USB drive and target partition

You will need an **8 GB+ USB drive** and at least **30 GB** of free space on an internal or dedicated drive.

1. Open **Disk Utility**, select your USB drive, and erase it as **ExFAT** with the **Master Boot Record (MBR)** scheme (ExFAT is required because modern Windows `install.wim` files exceed FAT32's 4 GB limit):

   ![](./images/windows-mbr-format.png)

   *Screenshot: Dortania's OpenCore Legacy Patcher documentation.*

2. Select the drive where you want to install Windows and create an **ExFAT** partition (if erasing an entire dedicated drive, use **GUID Partition Map**):

   ![](./images/windows-partition-1.png)

   *Screenshot: Dortania's OpenCore Legacy Patcher documentation.*

   ::: warning
   Double-check the target drive/partition before erasing to avoid data loss.
   :::

3. **Shared drive only:** Create a separate **200 MB MS-DOS (FAT)** partition for OpenCore, install OpenCore onto it with BridgePatcher (or move it with [MountEFI](https://github.com/corpnewt/MountEFI)), and remove OpenCore from the original EFI partition so you do not see duplicate entries in the boot picker. (Not needed if Windows is on its own dedicated drive.)

   ![](./images/windows-partition-2.png)

   *Screenshot: Dortania's OpenCore Legacy Patcher documentation.*

### Step 2: Copy the Windows ISO to the USB drive

1. Download the ISO from Microsoft:
   * [Download Windows 10 Disc Image (ISO)](https://www.microsoft.com/en-ca/software-download/windows10ISO)
   * [Download Windows 11 Disc Image (ISO)](https://www.microsoft.com/en-ca/software-download/windows11)
2. Double-click the `.iso` file in macOS to mount it:

   ![](./images/windows-iso.png)

   *Screenshot: Dortania's OpenCore Legacy Patcher documentation, with user and Mac names changed.*

3. Open **Terminal** and list mounted volumes so you can see the exact names of the mounted ISO and your USB drive:

   ```sh
   ls /Volumes
   ```

4. Copy the installer files to the USB drive using `rsync` (replace `CCCOMA_X64` with your mounted ISO volume name and `InstallWin10` with your USB drive name):

   ```sh
   rsync -r -P /Volumes/CCCOMA_X64/ /Volumes/InstallWin10
   ```

   ![](./images/rsync-progess.png)

   *Screenshot: Dortania's OpenCore Legacy Patcher documentation, with the user name changed.*

5. When finished, the root of your USB drive should look like this (the `efi`, `boot`, and `sources` folders must sit directly in the root, not inside a subfolder):

   ![](./images/windows-rsync-done.png)

   *Screenshot: Dortania's OpenCore Legacy Patcher documentation, with folder and user names changed.*

### Step 3: Run Windows Setup through OpenCore

1. Reboot your Mac into **BridgePatcher's OpenCore Boot Picker** and select the Windows installer entry (labelled `EFI Boot` or `Windows`).

   ::: warning
   Always boot the Windows USB **through OpenCore**, not straight from the Mac's native boot picker. If you see both `Windows` and `EFI Boot` outside OpenCore, boot into OpenCore first.
   :::

2. Follow the normal Windows installer prompts, select the ExFAT partition you created, format it inside Windows Setup, and install.

   ::: details Installing Windows 11 on unsupported Macs
   Windows 11 officially requires UEFI, TPM 2.0, and a supported CPU. During Windows Setup, follow this guide to [bypass the Windows 11 TPM 2.0 and CPU check](https://www.bleepingcomputer.com/news/microsoft/how-to-bypass-the-windows-11-tpm-20-requirement/).
   :::

3. If Windows Setup succeeds, skip straight to [Installing Boot Camp drivers](#installing-boot-camp-drivers) (unless you have a `MacPro4,1`, `MacPro5,1`, or `Xserve3,1`—read the warning below first).

::: details Advanced fallback: DISM deployment (MacPro4,1 / 5,1 / Xserve3,1 or installer error)

Only use this method if you are on a `MacPro4,1`, `MacPro5,1`, or `Xserve3,1`, or if standard Windows Setup fails with *"Windows could not prepare the computer to boot into the next phase of installation"*.

1. Boot the Windows installer via OpenCore and continue to *"Where do you want to install Windows?"*.
2. Select your target partition and click **Delete** (or delete all partitions on a dedicated empty drive), then click **New** → **OK** to create the Windows partitions:

   ![](./images/DISM-1.png)

   *Screenshot: Dortania's OpenCore Legacy Patcher documentation.*

   ![](./images/DISM-2.png)

   *Screenshot: Dortania's OpenCore Legacy Patcher documentation.*

3. Select the main (largest) partition and click **Format** (NTFS):

   ![](./images/DISM-3.png)

   *Screenshot: Dortania's OpenCore Legacy Patcher documentation.*

4. Press `Shift` + `F10` to open Command Prompt and check the drive letters for your Windows NTFS partition (e.g., `E:`), the FAT32 EFI partition (e.g., `C:`), and the USB installer (e.g., `D:`):

   ```cmd
   diskpart
   list vol
   exit
   ```

   ![](./images/DISM-4.png)

   *Screenshot: Dortania's OpenCore Legacy Patcher documentation.*

5. List the Windows editions inside `install.wim` (replace `D:` with your USB installer drive letter):

   ```cmd
   dism /Get-WimInfo /WimFile:D:\Sources\install.wim
   ```

   ![](./images/DISM-5.png)

   *Screenshot: Dortania's OpenCore Legacy Patcher documentation.*

6. Apply your chosen edition index (replace `D:`, index `6`, and `E:` with your own values):

   ```cmd
   dism /Apply-Image /ImageFile:D:\Sources\install.wim /index:6 /ApplyDir:E:\
   ```

   ![](./images/DISM-6.png)

   *Screenshot: Dortania's OpenCore Legacy Patcher documentation.*

7. Create the UEFI boot files (replace `E:` with your Windows partition drive letter):

   ```cmd
   bcdboot E:\Windows
   ```

   ![](./images/DISM-7.png)

   *Screenshot: Dortania's OpenCore Legacy Patcher documentation.*

:::

### Required on MacPro4,1, MacPro5,1, and Xserve3,1: Remove stock bootpicker entry

::: warning Do NOT reboot before completing this on MacPro4,1 / 5,1 / Xserve3,1
On `MacPro4,1`, `MacPro5,1`, and `Xserve3,1`, booting UEFI Windows through Apple's stock boot picker can corrupt Secure Boot NVRAM and brick the Mac. Remove the `EFI\Boot` folder so Windows can only be booted through OpenCore.
:::

In the Windows Setup Command Prompt (`Shift` + `F10`), switch to your EFI partition drive letter (replace `C:` if different) and delete `EFI\Boot`:

```cmd
C:
cd \EFI
rmdir /S /Q Boot
dir
```

![](./images/DISM-8.png)

*Screenshot: Dortania's OpenCore Legacy Patcher documentation.*

![](./images/DISM-9.png)

*Screenshot: Dortania's OpenCore Legacy Patcher documentation.*

If you could not delete it inside Windows Setup, shut down, boot macOS, mount the EFI partition with [MountEFI](https://github.com/corpnewt/MountEFI), and delete the `EFI/Boot` folder containing `Bootx64.efi`.

## Method 3: Legacy BIOS (CSM) mode

Use Legacy BIOS mode on older Intel Macs whose graphics or audio drivers do not work properly in UEFI mode—especially **2008–2010 Macs with NVIDIA Tesla GPUs**, **2011 Macs with Intel HD 3000** (`iMac12,x`, `MacBookPro8,x`), and other pre-2011 models.

* **Windows 10 vs. Windows 11:** Windows 10 supports Legacy BIOS officially. **Windows 11 officially requires UEFI**—installing Windows 11 in Legacy BIOS mode is unofficial and unsupported by Microsoft (it requires creating an MBR/BIOS-compatible installer with requirement bypasses, for example using Rufus on a Windows PC).
* **How to boot Legacy BIOS Windows:** OpenCore can only boot **UEFI** Windows, so a Legacy BIOS installation will **not** appear in OpenCore's Boot Picker. To boot Windows, restart your Mac while holding `⌥` (Option) and select **Windows** from the Mac's native boot picker.

### How to install in Legacy BIOS mode

1. **Easiest — Boot Camp Assistant on native macOS:** Boot into the Mac's natively supported macOS release (for example, High Sierra or El Capitan), open **Boot Camp Assistant**, and install 64-bit Windows 10 normally. Boot Camp sets up the hybrid MBR layout and downloads Apple's Legacy BIOS drivers automatically.
2. **Without Boot Camp (dedicated drive recommended):**
   * On a Windows PC, create a Legacy BIOS / MBR Windows installer USB (for instance with Rufus set to **MBR** / **BIOS or UEFI-CSM**), or burn a Windows 10 DVD for 2008–2011 Macs whose firmware refuses to BIOS-boot from USB.
   * Use a **separate physical drive** for Windows if your Mac supports multiple drives (like a Mac Pro or dual-drive Mac mini / iMac)—mixing macOS APFS and a manual hybrid MBR on the same disk is error-prone.
   * Hold `⌥` (Option) at startup (outside OpenCore), select the Windows DVD/USB, and install normally onto the MBR disk.
3. After Windows reaches the desktop, install your Mac's Boot Camp drivers using Brigadier below.

## Installing Boot Camp drivers

If you installed Windows without Boot Camp Assistant, download Apple's Boot Camp drivers using [Brigadier](https://github.com/timsutton/brigadier/releases/download/0.2.4/brigadier.exe):

1. Download `brigadier.exe` and move it to your Windows **Desktop**.
2. Open **Command Prompt** and run Brigadier with your Mac's real Model Identifier (replace `MODEL1,1`, e.g., `MacBookPro15,1`):

   ```cmd
   cd %USERPROFILE%\Desktop
   .\brigadier.exe --model=MODEL1,1
   ```

   * On older Macs where you want the newer **Boot Camp 6** package (for Windows 10/11 on unsupported models), fetch the `MacPro7,1` package instead:

   ```cmd
   .\brigadier.exe --model=MacPro7,1
   ```

   ![](./images/BOOTCAMP-1.png)

   *Screenshot: Dortania's OpenCore Legacy Patcher documentation.*

   ![](./images/BOOTCAMP-2.png)

   *Screenshot: Dortania's OpenCore Legacy Patcher documentation.*

3. Open the downloaded folder and run `Setup.exe`, or run `\Drivers\Apple\BootCamp.msi` (or `BootCamp64.msi`) from an **Administrator** Command Prompt.

## Troubleshooting

### "This version of Boot Camp is not intended for this computer model."

If OpenCore uses Moderate or higher SMBIOS spoofing, `Setup.exe` may reject the model. Either lower SMBIOS spoofing temporarily, or run `Drivers\Apple\BootCamp.msi` directly:

| Setup.exe | BootCamp.msi |
| :--- | :--- |
| ![](./images/windows-bootcamp-error.png)<br>*Screenshot: Dortania's OpenCore Legacy Patcher documentation.* | ![](./images/windows-bootcamp-msi.png)<br>*Screenshot: Dortania's OpenCore Legacy Patcher documentation.* |

::: details Running BootCamp.msi with compatibility mode (Administrator Command Prompt)

If `BootCamp.msi` refuses to launch (common with Boot Camp 4.0 packages), run it from an **Administrator** Command Prompt (replace `\path\to` with the actual folder path):

```cmd
set __COMPAT_LAYER=WIN7RTM && start "" "\path\to\BootCamp\Drivers\Apple\BootCamp.msi"
```

Alternatively, right-click `BootCamp.msi` → **Properties** → **Compatibility** and enable compatibility mode for an earlier Windows version.

:::

### iMac12,x bluescreen after driver installation (UEFI mode)

Intel HD 3000 iGPU drivers do not support UEFI booting in Windows. Either install Windows in [Legacy BIOS mode](#method-3-legacy-bios-csm-mode), or disable the iGPU: [iMac 12,1 Windows 10 Boot Loop – Fix Intel Graphics issue](https://zzq.org/?p=39).

### NVIDIA Tesla black screen after driver installation (UEFI mode)

The NVIDIA Tesla GPUs in 2008–2010 Macs do not support UEFI booting in Windows without low-level patching. Use [Legacy BIOS mode](#method-3-legacy-bios-csm-mode) instead.
