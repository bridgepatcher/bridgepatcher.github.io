# Aktualisieren

Diese Anleitung erklärt, wie du App, Bootloader und Patches vollständig auf den neuesten Stand bringst.

## App, OpenCore und Patches aktualisieren

Beim Öffnen prüft die App, ob eine neuere Version verfügbar ist. Wird ein Update gefunden, lädt die App es automatisch herunter und installiert es – ohne Rückfrage.

* Du kannst auch jederzeit über die Schaltfläche `Check for updates` unter `Settings -> App` nach Updates suchen.
* Automatische Updates sind deaktiviert, wenn die App aus dem Quellcode oder als Spezial-Build ausgeführt wird.

[Die neueste Version kannst du auch hier manuell herunterladen.](https://github.com/bridgepatcher/BridgePatcher/releases)

Nach einem App-Update aktualisiert BridgePatcher OpenCore standardmäßig automatisch und benachrichtigt dich, sobald die EFI-Partition aktualisiert wurde (starte deinen Mac neu, damit die neue OpenCore-Version aktiv wird); vor einem Neustart für Root-Patches wirst du weiterhin gefragt. Du kannst automatische OpenCore- oder Root-Patch-Updates unter `Settings -> App` (*Turn Off Auto OpenCore Updates* / *Turn Off Auto Root Patch Updates*) abschalten.

* Sind automatische Patch-Updates deaktiviert, fragt die App nach dem Update, ob du OpenCore und die Root-Patches aktualisieren möchtest:
  * Wenn du keine Einstellungen ändern musst, klicke auf „Yes“ und folge dem Ablauf, um OpenCore und die Root-Patches zu aktualisieren.
  * Wenn du zuerst Einstellungen ändern möchtest, wähle „No“, passe deine Einstellungen an und installiere OpenCore (**OpenCore → Install OpenCore**) sowie die Root-Patches (**macOS Configuration → Root Patching**) manuell neu. Manche Updates enthalten allerdings nur Sicherheitskorrekturen – nach einem reinen Sicherheitsupdate ändert das Neuerstellen von OpenCore vermutlich nichts.

### Automatische OpenCore-EFI-Backups

Bevor BridgePatcher eine bestehende OpenCore-Installation auf einer EFI-Partition überschreibt (sowohl auf T2- als auch auf Nicht-T2-Macs), sichert die App die bisherigen Dateien `EFI/OC`, `System`, `boot.efi` und `BridgeVersion.bin` automatisch als ZIP-Archiv unter:

```text
~/Library/Application Support/albert-mueller/BridgePatcher/EFI-Backups/
```

Jede Sicherung wird als `EFI-Backup_<Laufwerk>_<Modell>_v<Version>_<Zeitstempel>.zip` gespeichert; BridgePatcher behält automatisch die 5 neuesten Sicherungen. Startet ein neu installiertes OpenCore-Build nicht, entpacke das vorherige Backup-ZIP, kopiere `EFI` und `System` (sowie `boot.efi` und `BridgeVersion.bin`, falls vorhanden) auf einen FAT32-USB-Stick, halte beim Einschalten `⌥` (Wahltaste) gedrückt und wähle **EFI Boot** des USB-Sticks, um wieder mit dem funktionierenden EFI zu starten. Auf den 10 von Tahoe ausgeschlossenen T2-Macs steht auf der BridgePatcher-Release-Seite zusätzlich ein [modellspezifisches USB-Wiederherstellungs-EFI](./T2.md#usb-wiederherstellungs-efis-für-bestehende-tahoe-installationen) bereit.

| Update verfügbar (bei deaktivierten automatischen Updates) | App-Update erfolgreich, Frage zum Patch-Update |
| :--- | :--- |
| <img src="../images/OCLP_Update_Available.png" alt="Update verfügbar" width="500" /> | <img src="../images/OCLP_Update_Successful.png" alt="Update erfolgreich" width="400" /> |


#### BridgePatcher- und OpenCore-Version prüfen

Um zu prüfen, welche Version des OpenCore-Bootloaders und des Patchers du gerade nutzt, öffne die BridgePatcher-App, gehe zu `Settings -> Statistics` und suche nach „Booted Information“. Alternativ kannst du die Version mit den folgenden Befehlen im Terminal prüfen.

Status und Version der Root-Patches siehst du unter `macOS Configuration -> Root Patching`.

```bash
# OpenCore-Version
nvram 4D1FDA02-38C7-4A6A-9CC6-4BCCA8B30102:opencore-version
# Patcher-Version
nvram 4D1FDA02-38C7-4A6A-9CC6-4BCCA8B30102:BridgePatcher-Version
# Patcher-Version (EFI, das von einer Version vor der Umbenennung in BridgePatcher gebaut wurde)
nvram 4D1FDA02-38C7-4A6A-9CC6-4BCCA8B30102:OCLP-Version
```


| Version in der App | Version im Terminal |
| :--- | :--- |
| <img src="../images/OCLP_Booted_Version.png" alt="Gebootete Version" width="600" /> | <img src="../images/oclp-version.png" alt="BridgePatcher-Version" width="900" /><br>*Screenshot: Dokumentation von Dortanias OpenCore Legacy Patcher.* |


## BridgePatcher auf ein macOS-Update vorbereiten

Für macOS-Updates wird in der Regel empfohlen, die neueste BridgePatcher-Version zu nutzen. Dieser Abschnitt beschreibt, wie du BridgePatcher auf das neueste Update vorbereitest.

### Große Upgrades

Dieser Abschnitt gilt für große Upgrades, etwa `Sonoma (14)` -> `Sequoia (15)`.

1. Stelle sicher, dass die BridgePatcher-App auf dem neuesten Stand ist.
2. Erstelle nach dem App-Update OpenCore neu auf dem internen Laufwerk, um den Bootloader zu aktualisieren.
   * Du kannst auch die Root-Patches aktualisieren; das ist in diesem Schritt aber optional, da sie durch das Update ohnehin entfernt werden.
2. Lade die gewünschte macOS-Version herunter und erstelle mit BridgePatcher einen USB-Installationsstick, wie in der Anleitung [macOS-Installer erstellen](INSTALLER.md) beschrieben. Folge dann der Anleitung [OpenCore und macOS booten](BOOT.md), um den Installer auf deinem USB-Stick zu starten.
3. Starte die macOS-Installation und folge dem Ablauf. Benutze das Festplattendienstprogramm nicht, wenn du dein Laufwerk nicht löschen willst.
4. Installiere nach der Installation die [Root-Patches](POST-INSTALL.md#post-install-volume-patches-anwenden) erneut.

**Hinweis:** Große Upgrades können auch über die Systemeinstellungen funktionieren, auf Macs mit USB 1.1 wird davon aber dringend abgeraten, da USB nach der Installation überhaupt nicht mehr funktioniert. Auf allen anderen Modellen ist ein Update über die Systemeinstellungen in Ordnung, und du solltest keine Probleme haben, da macOS die Patches beim Upgrade ohnehin überschreibt.

### Kleine Updates

Dieser Abschnitt gilt für kleine Updates, auch „Punkt-Updates“ genannt, etwa `12.x`, `13.x` usw.

1. Stelle sicher, dass die BridgePatcher-App auf dem neuesten Stand ist.
2. Erstelle OpenCore neu auf dem internen Laufwerk, um den Bootloader zu aktualisieren.
   * Du kannst auch die Root-Patches aktualisieren; das ist in diesem Schritt aber optional, da sie durch das Update ohnehin entfernt werden.
3. Starte das Update über die Systemeinstellungen.
    * Wenn dein System [KDKSupportPkg](POST-INSTALL.md#kdk-kernel-debug-kit) benötigt, beginnt BridgePatcher automatisch mit dem Download, solange du mit dem Internet verbunden bist und der [Hintergrundprozess](PROCESS.md) aktiviert ist.
4. Gehe nach der Installation in die BridgePatcher-App und installiere die [Root-Patches](POST-INSTALL.md#post-install-volume-patches-anwenden) erneut.

::: warning Wichtig

Einige Systeme benötigen unter Sequoia nach einem Update beim Root-Patching [MetallibSupportPkg](POST-INSTALL.md#metallibsupportpkg), für dessen Download eine Internetverbindung nötig ist. Erkennt BridgePatcher keine Internetverbindung, bietet es zunächst nur einen Patch für WLAN an. Du musst dann neu starten, dich mit dem Internet verbinden und das Root-Patching für die übrigen Patches erneut ausführen.

:::
