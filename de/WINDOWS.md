# Windows installieren

Moderne Windows-Versionen unterstützen zwei Boot-Modi: **UEFI** und **Legacy BIOS (CSM)**. Welcher Modus und welche Installationsmethode am besten passt, hängt vom Alter deines Macs, der GPU und davon ab, ob du Windows 10 oder Windows 11 installierst.

* **OpenCore-Bootpicker:** Nur **UEFI**-Installationen von Windows erscheinen im OpenCore-Bootpicker. Windows im **Legacy-BIOS**-Modus wird über den nativen Mac-Bootpicker gestartet (beim Einschalten `⌥` Wahltaste gedrückt halten).
* **Firmware-Anforderung von Windows 11:** Windows 11 **erfordert offiziell UEFI** (sowie TPM 2.0 und Secure Boot, die auf nicht unterstützten Macs per Setup-Bypass umgangen werden müssen). Im Legacy-BIOS-Modus läuft Windows 11 nur inoffiziell über Workarounds und wird von Microsoft nicht unterstützt.

## Welche Methode soll ich verwenden?

| Methode | Am besten geeignet für | Bootpicker | Aufwand |
| :--- | :--- | :--- | :--- |
| [Boot-Camp-Assistent](#methode-1-boot-camp-assistent-empfohlen) | Macs mit nativer Windows-10-Boot-Camp-Unterstützung (Macs von 2015–2020 inkl. T2-Macs) | OpenCore (ab 2015 UEFI) oder Mac-`⌥`-Picker | Am einfachsten |
| [UEFI-Modus ohne Boot Camp](#methode-2-uefi-modus-ohne-boot-camp) | Macs ab 2011 ohne Boot-Camp-Assistent oder direkte Windows-11-Installationen | OpenCore-Bootpicker | Mittel |
| [Legacy-BIOS-Modus (CSM)](#methode-3-legacy-bios-modus-csm) | Macs von 2008–2010 mit NVIDIA Tesla, 2011er Macs mit Intel HD 3000 (`iMac12,x`) und ältere Macs, auf denen UEFI Grafik/Ton stört | Nur nativer Mac-`⌥`-Bootpicker | Mittel |

::: warning OpenCore auf gemeinsam genutzten Laufwerken schützen
Wenn macOS und Windows dasselbe interne Laufwerk teilen und du Windows im UEFI-Modus über OpenCore startest, lege im Festplattendienstprogramm eine separate **200-MB-Partition im Format MS-DOS (FAT)** an und installiere OpenCore dort. So überschreiben Windows-Updates OpenCore in der Haupt-EFI-Partition nicht.
:::

## Methode 1: Boot-Camp-Assistent (empfohlen)

Wenn dein Mac Windows 10 nativ im **Boot-Camp-Assistenten** unterstützt (z. B. Intel-Macs von 2015–2020 einschließlich T2-Macs), ist das der einfachste Weg:

1. Lade die 64-Bit-[Windows-10-ISO bei Microsoft](https://www.microsoft.com/de-de/software-download/windows10ISO) herunter.
2. Öffne unter macOS den **Boot-Camp-Assistenten** (`/Programme/Dienstprogramme/Boot Camp-Assistent.app`), wähle deine ISO und die gewünschte Partitionsgröße und folge den Schritten. Boot Camp erledigt Partitionierung, Starteinrichtung und Apples Windows-Treiber automatisch.
3. Wenn sich macOS und Windows ein Laufwerk teilen und Windows OpenCore als Standard-EFI-Starteintrag verdrängt, öffne BridgePatcher wieder unter macOS und installiere OpenCore neu (am besten auf einer eigenen 200-MB-FAT32-Partition).
4. Du möchtest stattdessen **Windows 11**? Installiere entweder zuerst Windows 10 per Boot Camp und aktualisiere mit TPM-/CPU-Bypass, oder nutze [Methode 2](#methode-2-uefi-modus-ohne-boot-camp) unten.

## Methode 2: UEFI-Modus ohne Boot Camp

Nutze diese Methode, wenn dein Mac keinen Boot-Camp-Assistenten für Windows 10/11 bietet oder du Windows 10 bzw. Windows 11 direkt im UEFI-Modus installieren möchtest, damit es im OpenCore-Bootpicker erscheint.

### Empfohlene Hardware für UEFI-Windows

* MacBook 2015 oder neuer (`MacBook8,x`+)
* MacBook Air 2011 oder neuer (`MacBookAir4,x`+)
* MacBook Pro 2011 oder neuer (`MacBookPro8,x`+)
* Mac mini 2011 oder neuer (`Macmini5,x`+)
* Mac Pro 2009* oder neuer (`MacPro4,1`+), aufgerüstete GPU empfohlen
* iMac 2010 oder neuer (`iMac11,x`+), aufgerüstete GPU empfohlen
* Xserve 2009* (`Xserve3,1`), aufgerüstete GPU empfohlen

*\*`MacPro4,1`, `MacPro5,1` und `Xserve3,1` benötigen den DISM-Fallback und das Entfernen von `EFI\Boot` weiter unten, um Installer-Fehler und NVRAM-Schäden zu vermeiden.*

::: warning Ältere GPUs mit Problemen im UEFI-Modus
Macs mit **NVIDIA-Tesla-GPUs (2008–2010)** bekommen unter UEFI-Windows nach der Treiberinstallation einen schwarzen Bildschirm, und **2011er Macs mit Intel HD 3000** (`iMac12,x`) erhalten einen Bluescreen, sofern die iGPU nicht deaktiviert wird. Nutze auf diesen Geräten [Methode 3: Legacy-BIOS-Modus (CSM)](#methode-3-legacy-bios-modus-csm).
:::

### Schritt 1: USB-Stick und Zielpartition vorbereiten

Du brauchst einen **USB-Stick mit mindestens 8 GB** und mindestens **30 GB** freien Speicherplatz auf einem internen oder eigenen Laufwerk.

1. Öffne das **Festplattendienstprogramm**, wähle deinen USB-Stick aus und formatiere ihn als **ExFAT** mit dem Schema **Master Boot Record (MBR)** (ExFAT ist nötig, weil moderne `install.wim`-Dateien größer als das 4-GB-Limit von FAT32 sind):

   ![](../images/windows-mbr-format.png)

   *Screenshot: Dokumentation von Dortanias OpenCore Legacy Patcher.*

2. Wähle das Ziellaufwerk für Windows aus und lege eine **ExFAT**-Partition an (wenn du ein ganzes eigenes Laufwerk löschst, wähle **GUID-Partitionstabelle**):

   ![](../images/windows-partition-1.png)

   *Screenshot: Dokumentation von Dortanias OpenCore Legacy Patcher.*

   ::: warning Warnung
   Prüfe das gewählte Laufwerk bzw. die Partition vor dem Löschen sorgfältig, um Datenverlust zu vermeiden.
   :::

3. **Nur bei gemeinsam genutztem Laufwerk:** Lege eine separate **200-MB-Partition im Format MS-DOS (FAT)** für OpenCore an, installiere OpenCore per BridgePatcher darauf (oder verschiebe es mit [MountEFI](https://github.com/corpnewt/MountEFI)) und entferne OpenCore aus der ursprünglichen EFI-Partition, damit im Bootpicker keine doppelten Einträge erscheinen. (Bei einem eigenen Laufwerk für Windows nicht nötig.)

   ![](../images/windows-partition-2.png)

   *Screenshot: Dokumentation von Dortanias OpenCore Legacy Patcher.*

### Schritt 2: Windows-ISO auf den USB-Stick kopieren

1. Lade die ISO bei Microsoft herunter:
   * [Windows-10-Datenträgerabbild (ISO) herunterladen](https://www.microsoft.com/de-de/software-download/windows10ISO)
   * [Windows-11-Datenträgerabbild (ISO) herunterladen](https://www.microsoft.com/de-de/software-download/windows11)
2. Doppelklicke die `.iso`-Datei unter macOS, um sie einzuhängen:

   ![](../images/windows-iso.png)

   *Screenshot: Dokumentation von Dortanias OpenCore Legacy Patcher, Benutzer- und Mac-Namen geändert.*

3. Öffne das **Terminal** und lasse dir alle eingehängten Volumes anzeigen, um die genauen Namen der ISO und deines USB-Sticks zu sehen:

   ```sh
   ls /Volumes
   ```

4. Kopiere die Installer-Dateien per `rsync` auf den USB-Stick (ersetze `CCCOMA_X64` durch den Volume-Namen der ISO und `InstallWin10` durch den Namen deines USB-Sticks):

   ```sh
   rsync -r -P /Volumes/CCCOMA_X64/ /Volumes/InstallWin10
   ```

   ![](../images/rsync-progess.png)

   *Screenshot: Dokumentation von Dortanias OpenCore Legacy Patcher, Benutzername geändert.*

5. Danach sollte das Stammverzeichnis des USB-Sticks so aussehen (`efi`, `boot` und `sources` müssen direkt im Stammverzeichnis liegen, nicht in einem Unterordner):

   ![](../images/windows-rsync-done.png)

   *Screenshot: Dokumentation von Dortanias OpenCore Legacy Patcher, Ordner- und Benutzernamen geändert.*

### Schritt 3: Windows-Setup über OpenCore starten

1. Starte deinen Mac in den **BridgePatcher-OpenCore-Bootpicker** und wähle den Windows-Installer (`EFI Boot` oder `Windows`).

   ::: warning Warnung
   Starte den Windows-USB-Stick immer **über OpenCore**, nicht direkt über den nativen Mac-Bootpicker. Wenn du außerhalb von OpenCore sowohl `Windows` als auch `EFI Boot` siehst, starte zuerst OpenCore.
   :::

2. Folge dem normalen Windows-Setup, wähle die angelegte ExFAT-Partition, formatiere sie im Setup und starte die Installation.

   ::: details Windows 11 auf nicht unterstützten Macs installieren
   Windows 11 erfordert offiziell UEFI, TPM 2.0 und eine unterstützte CPU. Folge während des Windows-Setups dieser Anleitung, um [die Windows-11-Prüfung für TPM 2.0 und CPU zu umgehen](https://www.bleepingcomputer.com/news/microsoft/how-to-bypass-the-windows-11-tpm-20-requirement/).
   :::

3. Wenn das Setup durchläuft, gehe direkt zu [Boot-Camp-Treiber installieren](#boot-camp-treiber-installieren) (außer auf `MacPro4,1`, `MacPro5,1` oder `Xserve3,1` – lies dort unbedingt zuerst den Warnhinweis unten).

::: details Fortgeschrittener Fallback: DISM-Methode (MacPro4,1 / 5,1 / Xserve3,1 oder Installer-Fehler)

Nutze diese Methode nur auf einem `MacPro4,1`, `MacPro5,1` oder `Xserve3,1`, oder wenn das normale Windows-Setup mit *„Windows konnte den Computer nicht für den Start in der nächsten Installationsphase vorbereiten“* abbricht.

1. Starte den Windows-Installer über OpenCore bis zum Schritt *„Wo möchten Sie Windows installieren?“*.
2. Markiere deine Zielpartition und klicke auf **Löschen** (oder lösche alle Partitionen auf einem leeren eigenen Laufwerk), klicke dann auf **Neu** → **OK**, um die Windows-Partitionen anzulegen:

   ![](../images/DISM-1.png)

   *Screenshot: Dokumentation von Dortanias OpenCore Legacy Patcher.*

   ![](../images/DISM-2.png)

   *Screenshot: Dokumentation von Dortanias OpenCore Legacy Patcher.*

3. Wähle die Hauptpartition (die größte) und klicke auf **Formatieren** (NTFS):

   ![](../images/DISM-3.png)

   *Screenshot: Dokumentation von Dortanias OpenCore Legacy Patcher.*

4. Drücke `Umschalt` + `F10`, um die Eingabeaufforderung zu öffnen, und prüfe die Laufwerksbuchstaben für deine Windows-NTFS-Partition (z. B. `E:`), die FAT32-EFI-Partition (z. B. `C:`) und den USB-Installer (z. B. `D:`):

   ```cmd
   diskpart
   list vol
   exit
   ```

   ![](../images/DISM-4.png)

   *Screenshot: Dokumentation von Dortanias OpenCore Legacy Patcher.*

5. Zeige die Windows-Editionen in `install.wim` an (ersetze `D:` durch den Buchstaben deines USB-Installers):

   ```cmd
   dism /Get-WimInfo /WimFile:D:\Sources\install.wim
   ```

   ![](../images/DISM-5.png)

   *Screenshot: Dokumentation von Dortanias OpenCore Legacy Patcher.*

6. Wende den gewünschten Index an (ersetze `D:`, Index `6` und `E:` durch deine eigenen Werte):

   ```cmd
   dism /Apply-Image /ImageFile:D:\Sources\install.wim /index:6 /ApplyDir:E:\
   ```

   ![](../images/DISM-6.png)

   *Screenshot: Dokumentation von Dortanias OpenCore Legacy Patcher.*

7. Erstelle die UEFI-Bootdateien (ersetze `E:` durch den Buchstaben deiner Windows-Partition):

   ```cmd
   bcdboot E:\Windows
   ```

   ![](../images/DISM-7.png)

   *Screenshot: Dokumentation von Dortanias OpenCore Legacy Patcher.*

:::

### Pflicht auf MacPro4,1, MacPro5,1 und Xserve3,1: Eintrag im Standard-Bootpicker entfernen

::: warning Auf MacPro4,1 / 5,1 / Xserve3,1 NICHT vorher neu starten
Auf `MacPro4,1`, `MacPro5,1` und `Xserve3,1` kann das Starten von UEFI-Windows über Apples Standard-Bootpicker den Secure-Boot-NVRAM beschädigen und den Mac unbrauchbar machen. Entferne den Ordner `EFI\Boot`, damit Windows ausschließlich über OpenCore gestartet werden kann.
:::

Wechsle in der Eingabeaufforderung des Windows-Setups (`Umschalt` + `F10`) auf den Laufwerksbuchstaben der EFI-Partition (ersetze `C:`, falls abweichend) und lösche `EFI\Boot`:

```cmd
C:
cd \EFI
rmdir /S /Q Boot
dir
```

![](../images/DISM-8.png)

*Screenshot: Dokumentation von Dortanias OpenCore Legacy Patcher.*

![](../images/DISM-9.png)

*Screenshot: Dokumentation von Dortanias OpenCore Legacy Patcher.*

Falls du den Ordner im Windows-Setup nicht entfernen konntest, fahre den Mac herunter, starte macOS, hänge die EFI-Partition mit [MountEFI](https://github.com/corpnewt/MountEFI) ein und lösche den Ordner `EFI/Boot` (mit `Bootx64.efi`).

## Methode 3: Legacy-BIOS-Modus (CSM)

Nutze den Legacy-BIOS-Modus auf älteren Intel-Macs, deren Grafik- oder Audiotreiber im UEFI-Modus nicht sauber funktionieren – insbesondere auf **Macs von 2008–2010 mit NVIDIA-Tesla-GPUs**, **2011er Macs mit Intel HD 3000** (`iMac12,x`, `MacBookPro8,x`) sowie anderen Modellen vor 2011.

* **Windows 10 vs. Windows 11:** Windows 10 unterstützt Legacy BIOS offiziell. **Windows 11 erfordert offiziell UEFI** – eine Installation im Legacy-BIOS-Modus ist inoffiziell und wird von Microsoft nicht unterstützt (dazu ist ein MBR-/BIOS-fähiger Installer mit Umgehung der Systemanforderungen nötig, z. B. erstellt mit Rufus unter Windows).
* **So startest du Legacy-BIOS-Windows:** OpenCore kann nur **UEFI**-Windows starten – eine Legacy-BIOS-Installation erscheint **nicht** im OpenCore-Bootpicker. Starte den Mac stattdessen mit gedrückter `⌥`-Taste (Wahltaste) und wähle **Windows** im nativen Mac-Bootpicker.

### Installation im Legacy-BIOS-Modus

1. **Am einfachsten – Boot-Camp-Assistent unter nativem macOS:** Starte die nativ unterstützte macOS-Version deines Macs (z. B. High Sierra oder El Capitan), öffne den **Boot-Camp-Assistenten** und installiere 64-Bit-Windows 10 regulär. Boot Camp richtet das Hybrid-MBR-Layout ein und lädt Apples Legacy-BIOS-Treiber automatisch.
2. **Ohne Boot Camp (eigenes Laufwerk empfohlen):**
   * Erstelle auf einem Windows-PC einen Legacy-BIOS-/MBR-Installer-Stick (z. B. mit Rufus im Modus **MBR** / **BIOS bzw. UEFI-CSM**) oder brenne eine Windows-10-DVD für Macs von 2008–2011, deren Firmware kein BIOS-Booten von USB unterstützt.
   * Nutze möglichst ein **eigenes physisches Laufwerk** für Windows, falls dein Mac mehrere Laufwerke unterstützt (wie Mac Pro oder Dual-Drive-Mac-mini / -iMac) – ein manuelles Hybrid-MBR auf derselben Festplatte wie macOS APFS ist fehleranfällig.
   * Halte beim Start `⌥` (Wahltaste) gedrückt (außerhalb von OpenCore), wähle die Windows-DVD bzw. den USB-Stick und installiere normal auf das MBR-Laufwerk.
3. Installiere auf dem Windows-Desktop anschließend die Boot-Camp-Treiber mit Brigadier (siehe unten).

## Boot-Camp-Treiber installieren

Wenn du Windows ohne den Boot-Camp-Assistenten installiert hast, lade Apples Boot-Camp-Treiber mit [Brigadier](https://github.com/timsutton/brigadier/releases/download/0.2.4/brigadier.exe) herunter:

1. Lade `brigadier.exe` herunter und verschiebe die Datei auf deinen Windows-**Desktop**.
2. Öffne die **Eingabeaufforderung** und starte Brigadier mit der echten Modell-Identifizierung deines Macs (ersetze `MODEL1,1`, z. B. `MacBookPro15,1`):

   ```cmd
   cd %USERPROFILE%\Desktop
   .\brigadier.exe --model=MODEL1,1
   ```

   * Für ältere Macs, auf denen du das neuere **Boot-Camp-6**-Paket für Windows 10/11 nutzen möchtest, lade stattdessen das Paket für `MacPro7,1`:

   ```cmd
   .\brigadier.exe --model=MacPro7,1
   ```

   ![](../images/BOOTCAMP-1.png)

   *Screenshot: Dokumentation von Dortanias OpenCore Legacy Patcher.*

   ![](../images/BOOTCAMP-2.png)

   *Screenshot: Dokumentation von Dortanias OpenCore Legacy Patcher.*

3. Öffne den heruntergeladenen Ordner und starte `Setup.exe`, oder führe `\Drivers\Apple\BootCamp.msi` (bzw. `BootCamp64.msi`) in einer **Eingabeaufforderung als Administrator** aus.

## Fehlerbehebung

### „Diese Version von Boot Camp ist nicht für dieses Computermodell vorgesehen.“

Wenn OpenCore SMBIOS-Spoofing der Stufe „Moderate“ oder höher verwendet, lehnt `Setup.exe` das Modell unter Umständen ab. Senke entweder vorübergehend die Spoofing-Stufe oder starte `Drivers\Apple\BootCamp.msi` direkt:

| Setup.exe | BootCamp.msi |
| :--- | :--- |
| ![](../images/windows-bootcamp-error.png)<br>*Screenshot: Dokumentation von Dortanias OpenCore Legacy Patcher.* | ![](../images/windows-bootcamp-msi.png)<br>*Screenshot: Dokumentation von Dortanias OpenCore Legacy Patcher.* |

::: details BootCamp.msi im Kompatibilitätsmodus starten (Eingabeaufforderung als Administrator)

Falls `BootCamp.msi` den Start verweigert (häufig bei Boot-Camp-4.0-Paketen), starte es in einer **Administrator-Eingabeaufforderung** (ersetze `\pfad\zu` durch den tatsächlichen Ordnerpfad):

```cmd
set __COMPAT_LAYER=WIN7RTM && start "" "\pfad\zu\BootCamp\Drivers\Apple\BootCamp.msi"
```

Alternativ kannst du per Rechtsklick auf `BootCamp.msi` → **Eigenschaften** → **Kompatibilität** den Kompatibilitätsmodus für eine ältere Windows-Version aktivieren.

:::

### Bluescreen auf iMac12,x nach der Treiberinstallation (UEFI-Modus)

Intels HD-3000-iGPU-Treiber unterstützen kein UEFI-Booten unter Windows. Installiere Windows entweder im [Legacy-BIOS-Modus](#methode-3-legacy-bios-modus-csm) oder deaktiviere die iGPU: [iMac 12,1 Windows 10 Boot Loop – Fix Intel Graphics issue](https://zzq.org/?p=39).

### Schwarzer Bildschirm mit NVIDIA Tesla nach der Treiberinstallation (UEFI-Modus)

Die NVIDIA-Tesla-GPUs in Macs von 2008 bis 2010 unterstützen kein UEFI-Booten unter Windows ohne Low-Level-Patches. Nutze stattdessen den [Legacy-BIOS-Modus](#methode-3-legacy-bios-modus-csm).
