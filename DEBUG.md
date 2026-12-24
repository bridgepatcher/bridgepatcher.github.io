# How to debug with OpenCore

For those who've hit an odd bug and are unsure if it's user error or within the patcher, we recommend asking in our [GitHub Discussions](https://github.com/bridgepatcher/BridgePatcher/discussions) or on [r/BridgePatcher](https://www.reddit.com/r/BridgePatcher/) for help.

## Debugging yourself

The easiest way to debug yourself is via the OpenCore settings: click **OpenCore** in the main menu and open the **Debugging** tab. Here there are many different settings, however, the 3 main options that will help are:

* "Verbose"
* "OpenCore Debugging"
* "Kext Debugging"

<div align="left">
             <img src="./images/ocdebugimage.png" alt="BridgePatcher debug" width="600" />
</div>


When you've enabled these 3 options, rebuild OpenCore and install to your drive. This will provide much greater debug information as well as write logs to the EFI Partition.

## Obtaining OpenCore logs from disk

With "OpenCore Debugging" set, on every boot there will be a .txt file generated on the EFI Partition. To grab these logs, [download and run MountEFI](https://github.com/corpnewt/MountEFI):

<div align="left">
             <img src="./images/mountefi.png" alt="Mount EFI" width="600" />
</div>

*Screenshot: Dortania's OpenCore Legacy Patcher documentation, with the user name changed.*

Once you've mounted the EFI Partition of the drive you have macOS on, you should see some nice logs:

<div align="left">
             <img src="./images/logs-efi.png" alt="Mount EFI" width="800" />
</div>

*Screenshot: Dortania's OpenCore Legacy Patcher documentation, with folder and user names changed.*

## Obtaining Kernel logs from macOS

With "Kext Debugging" set, every boot will now have much more detailed logs stored in the OS. To get these logs, simply run the below command:

```sh
sudo dmesg > ~/Desktop/DMESG.txt
```

From there, you'll have a log on your desktop.

## Filing an issue with us

Now that you have proper logs, you can now [file issues with us](https://github.com/bridgepatcher/BridgePatcher/issues). This is a reminder to include the following info:

* Model that you're patching for (ie. MacBookPro10,1)
* Target OS (ie. macOS 11.2.3)
* Host OS (ie. macOS 10.15.7)
* Upload of your OpenCore Build Folder
* Upload of your OpenCore log (if applicable)
* Upload of your Kernel log (if applicable)

Additionally, please search to see if the issue has been reported before. This avoids having duplicate issues.
