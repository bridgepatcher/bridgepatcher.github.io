# macOS Tahoe

<img width="1064" height="370" alt="macOS Tahoe" src="../images/macos-tahoe.png" />

*Da sind wir nun – das letzte für Intel-Macs*

macOS 26 Tahoe ist das letzte große macOS-Release, das Apple für Intel-Macs ausliefert. Es lässt eine große Zahl von Intel-Macs fallen, die meisten davon mit T2-Sicherheitschip – deshalb ist es der Hauptfokus von BridgePatcher.

Die Unterstützung für macOS Tahoe in BridgePatcher befindet sich derzeit im **Beta**-Stadium (`4.0.0 beta 9` / `4.0.0.2009000`). Rechne mit Fehlern, sichere vorher deine Daten und melde Probleme bitte in den [GitHub Discussions](https://github.com/bridgepatcher/BridgePatcher/discussions) oder auf [r/BridgePatcher](https://www.reddit.com/r/BridgePatcher/).


## Neu fallen gelassene Hardware

* MacBookAir9,1 :       MacBook Air (Retina, 13 Zoll, 2020)
* MacBookPro15,1 :      MacBook Pro (15 Zoll, 2018 und 2019)
* MacBookPro15,2 :      MacBook Pro (13 Zoll, 2018 und 2019, vier Thunderbolt-3-Anschlüsse)
* MacBookPro15,3 :      MacBook Pro (15 Zoll, 2018 und 2019, Vega-Grafik)
* MacBookPro15,4 :      MacBook Pro (13 Zoll, 2019, zwei Thunderbolt-3-Anschlüsse)
* MacBookPro16,3 :      MacBook Pro (13 Zoll, 2020, zwei Thunderbolt-3-Anschlüsse)
* Macmini8,1 :          Mac mini (Ende 2018)
* iMac19,1 :            iMac (Retina 5K, 27 Zoll, 2019)
* iMac19,2 :            iMac (Retina 4K, 21,5 Zoll, 2019)
* iMacPro1,1 :          iMac Pro (2017)

Alle diese Modelle außer dem iMac (2019) haben einen T2-Sicherheitschip.

Die einzigen Intel-Macs, auf denen Tahoe noch nativ läuft, sind das MacBook Pro (16 Zoll, 2019), das MacBook Pro (13 Zoll, 2020, vier Thunderbolt-3-Anschlüsse), der iMac (Retina 5K, 27 Zoll, 2020) und der Mac Pro (2019).

## Aktueller Stand

BridgePatcher unterstützt die Installation und den Start von macOS Tahoe auf den folgenden Intel-Mac-Familien, wobei einige Hardware- und Upgrade-Einschränkungen bestehen (Details weiter unten auf dieser Seite):

| Modellfamilie | Kennungen | Hinweise |
| :--- | :--- | :--- |
| MacBook (2008–2017) | `MacBook5,1` – `MacBook10,1` | Non-Metal-/Legacy-Metal-Root-Patches (native Grafik auf `MacBook10,1`) |
| MacBook Air (2008–2020) | `MacBookAir2,1` – `MacBookAir9,1` | `MacBookAir8,1`–`9,1` sind T2-Macs (Beta) |
| MacBook Pro (2008–2020) | `MacBookPro4,1` – `MacBookPro15,4`, `MacBookPro16,3` | `MacBookPro13,2`/`13,3`/`14,2`/`14,3` (T1): Touch ID, iCloud & Apple-Watch-Entsperren unter Tahoe standardmäßig aktiv (`4.0.0 beta 9+`); `15,x` & `16,3` sind T2-Macs (Beta; `15,3` Vega 16/20 ungetestet); `16,1`, `16,2`, `16,4` laufen nativ mit Tahoe |
| Mac mini (2009–2018) | `Macmini3,1` – `Macmini8,1` | `Macmini8,1` ist ein T2-Mac (Beta; auf Hardware bestätigt) |
| iMac (2007–2019) | `iMac7,1` – `iMac19,2` | `iMac20,1` / `20,2` laufen nativ mit Tahoe |
| iMac Pro (2017) | `iMacPro1,1` | T2-Mac (Beta); auf Hardware bestätigt (natives Radeon Pro Vega 56 Metal 3 & `BCM4364B2`-WLAN) |
| Mac Pro (2008–2013) | `MacPro3,1` – `MacPro6,1` | `MacPro7,1` läuft nativ mit Tahoe |
| Xserve (2008–2009) | `Xserve2,1` – `Xserve3,1` | Non-Metal-Root-Patches |

Auf Macs **ohne** T2-Chip kann BridgePatcher macOS Tahoe installieren und Root-Patches anwenden, einige Herausforderungen bleiben jedoch bestehen (siehe unten).

Auf **T2-Macs** installiert BridgePatcher (`4.0.0 beta 9` / `4.0.0.2009000`) macOS Tahoe, startet bis zum Schreibtisch, unterstützt inkrementelle Softwareupdates und bietet SSV-sicheres WLAN für alle 10 unter Tahoe weggefallenen T2-Modelle. Eine Installation auf einem **separaten APFS-Volume** statt eines In-Place-Upgrades über Sequoia wird weiterhin empfohlen, damit dein natives macOS und die native Wiederherstellung erhalten bleiben. Den aktuellen Stand und modellspezifische Hinweise findest du unten unter [T2-Sicherheitschip](#t2-sicherheitschip) sowie unter [T2-Macs und macOS Tahoe](MODELS.md#t2-macs-und-macos-tahoe).

## Nicht funktionierende Funktionen

Auf den meisten gepatchten Macs funktionieren iPhone-Synchronisierung (iPhone Mirroring) und Apple Intelligence nicht.

iPhone Mirroring benötigt den T2 zur Attestierung und Apple Intelligence eine NPU, die es nur bei Apple Silicon gibt. Da es sich um Hardwareanforderungen handelt, kann der Patcher dafür keine Lösung bieten.

## Probleme

* [T2-Sicherheitschip](#t2-sicherheitschip)
* [T1-Sicherheitschip (Touch Bar MacBook Pro 2016–2017)](#t1-sicherheitschip-touch-bar-macbook-pro-2016-2017)
* [Audiounterstützung](#audiounterstutzung)
* [Dual-Socket-CPUs bei Mac Pros und Xserve](#dual-socket-cpus-bei-mac-pro-2008-und-xserve-2008)
* [Unterstützung für USB 1.1 (OHCI/UHCI)](#unterstutzung-fur-usb-1-1-ohci-uhci)
* [Grafikunterstützung und Probleme](#grafikunterstutzung-und-probleme)


### T2-Sicherheitschip

Das Booten nicht unterstützter T2-Macs über OpenCorePkg endete früher in einer Kernel Panic, weil AppleKeyStore.kext bei der Kommunikation mit dem T2-Chip in Timeouts lief:

```
"AppleKeyStore":3212:0: sks timeout strike 18
"AppleKeyStore":3212:0: sks timeout strike 19
"AppleKeyStore":3212:0: sks timeout strike 20
panic(cpu 0 caller 0xffffff801cd12509): "AppleSEPManager panic for "AppleKeyStore": sks request timeout" @AppleSEPManagerIntel.cpp:809
```

**Diese Panic tritt nicht mehr auf.** BridgePatcher kommt auf nicht unterstützten T2-Macs inzwischen an den AppleKeyStore-Timeouts vorbei, sodass die Geräte in den Tahoe-Installer booten.

Inzwischen läuft auch die Installation vollständig durch, und nicht unterstützte T2-Macs starten bis zum Schreibtisch inklusive Softwareupdate- und Cryptex-Unterstützung (`T2TahoeFixup 1.2.0`, `T2WLANInjector 1.2.0` und `T2WLANHashstore 1.2.0` ab `4.0.0 beta 6`, mit behobener `BuildManifest.plist`-Hashprüfung bei inkrementellen Updates und automatischem Neustart nach einer Kernel Panic). Rechne weiterhin mit Fehlern, während an den verbleibenden Problemen gearbeitet wird.

::: warning Separates APFS-Volume empfohlen
Lege im Festplattendienstprogramm ein neues APFS-Volume (im bestehenden Container) an, statt ein In-Place-Upgrade über macOS Sequoia durchzuführen. So bleiben dein natives macOS und die native macOS-Wiederherstellung erhalten; sichere vorher wichtige Daten.
:::

**Hardware-Status der unter Tahoe weggefallenen T2-Macs (`4.0.0 beta 9` – 9 von 10 Modellen auf dem Desktop bestätigt):**

| Kennung | Modell | Grafik | WLAN unter Tahoe | Status |
| :--- | :--- | :--- | :--- | :--- |
| `MacBookAir8,1` | MacBook Air (Retina, 13 Zoll, 2018) | Intel UHD 617 (nativ) | `BCM4355` (SSV-sicheres Staging) | Desktop-Start bestätigt (`BCM4355`-Staging unterstützt) |
| `MacBookAir8,2` | MacBook Air (Retina, 13 Zoll, 2019) | Intel UHD 617 (nativ) | `BCM4355` (SSV-sicheres Staging) | Auf Hardware bestätigt (interne SSD + EFI, WLAN, BT-Koexistenz, Ruhezustand) |
| `MacBookAir9,1` | MacBook Air (Retina, 13 Zoll, 2020) | Intel Iris Plus (nativ) | `BCM4377b` (SSV-sicheres Staging) | Auf Hardware bestätigt (Desktop-Start & `BCM4377b`-WLAN bestätigt) |
| `MacBookPro15,1` | MacBook Pro (15 Zoll, 2018–2019, Polaris) | Intel UHD 630 + Radeon Pro 555X/560X (nativ) | `BCM4364` (nativ) | Auf Hardware bestätigt (interne SSD, Dual-GPU-Metal, Touch ID, FileVault) |
| `MacBookPro15,2` | MacBook Pro (13 Zoll, 2018–2019, 4 TB3) | Intel Iris Plus 655 (nativ) | `BCM4364` (nativ) | Auf Hardware bestätigt (separates APFS-Volume, native Treiber) |
| `MacBookPro15,3` | MacBook Pro (15 Zoll, 2018–2019, Vega) | Intel UHD 630 + AMD Vega 16/20 (ungetestet) | `BCM4364` (nativ) | Ungetestet (noch kein bestätigter Hardware-Bericht) |
| `MacBookPro15,4` | MacBook Pro (13 Zoll, 2019, 2 TB3) | Intel Iris Plus 645 (nativ) | `BCM4377b` (SSV-sicheres Staging) | Auf Hardware bestätigt (Desktop-Start, `BCM4377b`-WLAN + BT bestätigt) |
| `MacBookPro16,3` | MacBook Pro (13 Zoll, 2020, 2 TB3) | Intel Iris Plus 645 (nativ) | `BCM4377b` (SSV-sicheres Staging) | Desktop-Start bestätigt (`BCM4377b`-WLAN integriert; `16,3`-WLAN-Bericht offen) |
| `Macmini8,1` | Mac mini (Ende 2018) | Intel UHD 630 (nativ) | `BCM4364` (nativ) | Auf Hardware bestätigt (interne SSD + EFI, UHD 630, Ruhezustand) |
| `iMacPro1,1` | iMac Pro (2017) | Radeon Pro Vega 56/64/64X (natives Metal 3 auf Vega 56) | `BCM4364B2` (nativ) | Auf Hardware bestätigt (5K Vega 56 Metal 3, WLAN, 10GbE, FileVault, SSV versiegelt) |

**macOS-Tahoe-Installer auf T2-Macs starten:**

* Starte den Installer über OpenCore (`EFI Boot`) von einem **bootfähigen Installationsmedium**, nicht durch Öffnen von `Install macOS Tahoe.app` aus macOS Sequoia oder Sonoma heraus. `T2TahoeFixup` nutzt absichtlich `MinKernel 25.0.0` (unterhalb von Darwin 25 / Tahoe inaktiv), damit native Dual-Boot-Installationen von Sequoia oder Sonoma ihre echte Hardware-Identität behalten; beim Starten der Installer-App unter Darwin 24 meldet macOS daher beabsichtigt, dass das Update nicht mit diesem Mac kompatibel ist. In der [Anleitung für T2-Macs](T2.md) findest du die Schritte für USB-Sticks sowie eine optionale Methode mit temporärer interner HFS+-Partition.

**Voraussetzung für die T2-`bridgeOS`-Firmware:**

* Nicht unterstützte T2-Macs erhalten während einer Installation von macOS Tahoe **keine** `bridgeOS`-Firmware-Updates. Kommt dein Mac von einer älteren macOS-Version (z. B. macOS 10.15 Catalina bis zu einem frühen macOS 14 Sonoma vor `22P`), aktualisiere zuerst nativ auf **macOS 15 Sequoia** – bzw. auf `MacBookAir8,1` und `MacBookAir8,2`, die maximal Sonoma unterstützen, auf das neueste **macOS 14 Sonoma** (`14.7+` / `14.8+`, das `22P`/`23P`-`bridgeOS` enthält) – oder spiele das neueste `bridgeOS` per **DFU-Revive** über einen zweiten Mac ein, bevor du Tahoe installierst.
* Ein veraltetes `bridgeOS` führt unter Tahoe dazu, dass grafische Passwortabfragen, Systemeinstellungen, iCloud-Anmeldungen und Touch ID gültige Passwörter ablehnen (selbst wenn Anmeldung und `sudo` im Terminal noch funktionieren). Prüfe deine Firmware-Version mit `system_profiler SPiBridgeDataType` und siehe [Fehlerbehebung](TROUBLESHOOT-MISC.md#t2-mac-lehnt-passwort-bei-gui-abfragen-oder-icloud-unter-tahoe-ab).

**WLAN und Root-Patching auf T2-Macs:**

* **`BCM4364`-Modelle (`MacBookPro15,1`, `MacBookPro15,2`, `MacBookPro15,3`, `Macmini8,1`, `iMacPro1,1`):** WLAN, Bluetooth, T2-Audio und die eingebauten Grafiktreiber funktionieren nativ unter Tahoe (einschließlich Radeon Pro Vega 56 Metal 3 auf `iMacPro1,1`; `MacBookPro15,3` Vega 16/20 ist noch ungetestet). **Führe auf diesen Modellen kein Post-Install-Root-Patching aus**, damit das signierte System-Volume (SSV) versiegelt bleibt.
* **`BCM4355`- (`MacBookAir8,1`, `MacBookAir8,2`) und `BCM4377b`-Modelle (`MacBookPro15,4`, `MacBookPro16,3`, `MacBookAir9,1`):** Beide Chipsätze werden ohne Änderungen an `/System` über `T2WLANInjector 1.2.0`, `T2WLANHashstore 1.2.0` und `T2TahoeFixup 1.2.0` unterstützt. Öffne ab `4.0.0 beta 8` in BridgePatcher **macOS** (oder **Post-Install Root Patch**) → **Stage T2 Wi-Fi Firmware** und klicke auf **Fetch from Apple (~60 MB)**, um nur die geprüften Firmware-Dateien direkt von Apples Update-Server zu laden, auf **Choose Installer...**, um sie aus einem lokalen macOS-12–15-Installer (`.app`, `InstallAssistant.pkg`, `SharedSupport.dmg` oder Update-`.zip`) zu extrahieren, oder wähle ein eingebundenes macOS-12–15-Volume bzw. einen Ordner. In der Befehlszeile stehen `--stage_t2_wifi_firmware --t2_wifi_fetch_apple` und `--stage_t2_wifi_firmware --t2_wifi_source <Pfad>` zur Verfügung. Führe nach dem Bereitstellen der Firmware kein Post-Install-Root-Patching aus, damit SSV versiegelt bleibt.

**SIP auf T2-Macs (ab `4.0.0 beta 9`):**

* BridgePatcher setzt SIP auf T2-Macs standardmäßig auf `0x803` (`ALLOW_UNAUTHENTICATED_ROOT`, erforderlich, damit Installationen und Softwareupdates von macOS Tahoe nicht mit Fehler -81 fehlschlagen).
* SIP lässt sich auf T2-Macs jetzt unter **OpenCore → Security** anpassen (**Reset SIP** stellt `0x803` wieder her). Du kannst nach der Installation von Tahoe volles SIP (`0x0`) aktivieren und `ALLOW_UNAUTHENTICATED_ROOT` vor künftigen Tahoe-Updates wieder einschalten.

**Behebung von `AppleKeyStore: sks timeout strike` nach unsauberem Ausschalten:**

* **Behoben ab `4.0.0 beta 13` (`4.0.0.2013000`):** BridgePatcher schreibt beim Erstellen von OpenCore für T2-Macs jetzt eine 32 Byte große `BridgeVersion.bin` (Version `15.16.0.0`) neben OpenCore und `boot.efi` und verhindert damit die `sks timeout strike`-Blockade nach erzwungenem Ausschalten, leerem Akku oder SMC-Reset. Erstelle und installiere OpenCore mit `4.0.0 beta 13` oder neuer.
* Auf `4.0.0 beta 12` und älter (oder bevor OpenCore neu erstellt wurde): **Starte die native macOS-Wiederherstellung (`⌘` + `R`, ohne OpenCore) und wähle Apple-Menü › Neustart.** Es ist weder `nvram -c` noch ein NVRAM-Reset (`⌥` + `⌘` + `P` + `R`) nötig, sodass WLAN-, Audio- und Boot-Einstellungen erhalten bleiben. Halte danach bei Bedarf `⌥` (Wahltaste) gedrückt und wähle **EFI Boot**, falls OpenCore nicht automatisch startet. OpenCores eigene Einträge **Reset NVRAM** und **Shut Down** beheben diesen hängenden Zustand nicht. Führe `nvram -c` im Terminal der Wiederherstellung nur dann aus, wenn der reine Start in die Wiederherstellung mit anschließendem Neustart nicht geholfen hat.
* Auf einigen T2-MacBooks (z. B. `MacBookPro15,1`) kann tiefer Ruhezustand gelegentlich zu einer BridgeOS-Power-State-Abweichung (`AppleSSM`) mit Neustart beim Aufwachen führen; dies wird weiter untersucht.

Wenn du beim Testen helfen oder Ergebnisse teilen möchtest, nutze bitte die [GitHub Discussions](https://github.com/bridgepatcher/BridgePatcher/discussions) oder [r/BridgePatcher](https://www.reddit.com/r/BridgePatcher/).

### T1-Sicherheitschip (Touch Bar MacBook Pro 2016–2017)

Ab `4.0.0 beta 9` (`4.0.0.2009000`) aktiviert BridgePatcher die T1-Touch-ID-Unterstützung unter macOS Tahoe für `MacBookPro13,2`, `MacBookPro13,3`, `MacBookPro14,2` und `MacBookPro14,3` standardmäßig – eine separate Einstellung ist nicht mehr nötig.

Neun OpenCore-Kernel-Patches im Arbeitsspeicher für die mitgelieferten `AppleKeyStore-Tahoe 1.2.0` und `AppleCredentialManager 1.0.0` beheben die früheren Class-C-Keystore-Konflikte, sodass Touch ID, iCloud-Schlüsselbund, iCloud-Fotos, Admin-Passwortabfragen und das automatische Entsperren mit der Apple Watch unter Tahoe gemeinsam funktionieren (auf Hardware getestet auf `MacBookPro14,3` mit aktiviertem FileVault). Wenn du von einer früheren Beta wechselst, erstelle und installiere OpenCore neu, starte neu und mache danach die Root-Patches rückgängig und wende sie erneut an.

### Audiounterstützung

macOS Tahoe enthält AppleHDA.kext nicht mehr, den Treiber für die eingebaute Audioausgabe von Intel-Macs. Auf betroffenen Macs stellt BridgePatcher den Ton über den Root-Patch „Modern Audio“ wieder her – führe nach der Installation von Tahoe also unbedingt das Root-Patching aus. Ausnahme ist der iMac (2019), siehe unten.

#### iMac (2019): Ton ohne Root-Patching

Ab BridgePatcher **4.0.0.2000003.3** wird der Ton auf dem iMac (Retina 5K, 27", 2019) und dem iMac (Retina 4K, 21,5", 2019) (`iMac19,1` und `iMac19,2`) von OpenCore statt vom Root-Patch „Modern Audio“ wiederhergestellt. Auf diesen Macs ließ sich der Root-Patch unter Umständen nicht installieren, oder der Mac blieb nach dem Neustart beim Verbotszeichen hängen.

Wenn du OpenCore für einen dieser iMacs erstellst, fügt BridgePatcher [SimpleHDA](https://github.com/laobamac/SimpleHDA) von laobamac zusammen mit AppleALC (Layout `alcid=7`) hinzu – die Methode, die ein Community-Mitglied [auf einem iMac19,2 gefunden und getestet hat](https://github.com/orgs/bridgepatcher/discussions/315). Am System-Volume ändert sich nichts, für den Ton sind also kein Root-Patching, kein Kernel Debug Kit und keine SIP-Änderung nötig.

1. Aktualisiere BridgePatcher auf 4.0.0.2000003.3 oder neuer.
2. Falls der Root-Patch „Modern Audio“ installiert ist, mache die Root-Patches zuerst rückgängig. Solange er installiert ist, behält BridgePatcher den funktionierenden Root-Patch und fügt SimpleHDA nicht hinzu, damit AppleHDA nicht doppelt geladen wird.
3. Stelle sicher, dass der Mac mit dem Internet verbunden ist, und erstelle und installiere dann OpenCore.
4. Starte neu. Falls kein Ton kommt, setze den NVRAM einmal über die OpenCore-Bootauswahl zurück.

::: tip Gut zu wissen

* SimpleHDA ist nicht in BridgePatcher enthalten, weil seine Lizenz die Weitergabe nicht erlaubt. Es wird beim Erstellen von OpenCore aus den GitHub-Releases von laobamac heruntergeladen und nur verwendet, wenn seine Prüfsumme stimmt. Ohne Internetverbindung wird OpenCore ohne SimpleHDA erstellt, und der Root-Patch „Modern Audio“ bleibt verfügbar.
* AppleALC und SimpleHDA werden nur unter macOS Tahoe geladen, ältere macOS-Versionen im Dual-Boot behalten also ihren nativen Ton.
* Die Funktion ist standardmäßig aktiv und lässt sich unter OpenCore -> Extras -> „SimpleHDA Tahoe Audio“ abschalten. Die Einstellung wird nur angezeigt, wenn du für einen dieser iMacs erstellst.
* Auf dem iMac19,2 wurde sie als funktionierend gemeldet. Der iMac19,1 ist noch ungetestet – bitte teile deine Ergebnisse in der [Diskussion](https://github.com/orgs/bridgepatcher/discussions/315).

:::

### Dual-Socket-CPUs bei Mac Pro 2008 und Xserve 2008

Wie schon bei macOS Sequoia führte das Booten von Tahoe auf einem Mac Pro 2008 (MacPro3,1) oder Xserve 2008 (Xserve2,1) mit mehr als 4 Kernen früher zu einer Kernel Panic, daher haben ältere Patcher-Versionen die zusätzlichen Kerne deaktiviert.

BridgePatcher korrigiert stattdessen jetzt die Startreihenfolge der CPUs im Kernel, sodass unter Tahoe und beim Dual-Boot mit älteren macOS-Versionen alle Kerne nutzbar sind. Eine Einstellung ist nicht nötig.

### Unterstützung für USB 1.1 (OHCI/UHCI)

Bei Penryn-Systemen, Mac Pros vor 2013 und Xserve wurde die Unterstützung für USB 1.1 in macOS Ventura komplett entfernt; das gilt daher bis einschließlich Tahoe.
Auch wenn USB 1.1 unwichtig erscheinen mag, hängen viele wichtige Geräte deines Systems daran, darunter:

* Tastatur und Trackpad bei Laptops
* IR-Empfänger
* Bluetooth

Auf [der Fehlerbehebungsseite](TROUBLESHOOT-HARDWARE.md#tastatur-maus-und-trackpad-funktionieren-im-installer-oder-nach-einem-update-nicht) erfährst du, wie du dieses Problem umgehen kannst.


### Grafikunterstützung und Probleme

Dieser Build enthält sowohl Legacy-Metal- als auch Non-Metal-Patches für macOS Tahoe, basierend auf den Upstream-Patches von Dortania. Unter den folgenden Links findest du weitere Informationen zur Unterstützung von Legacy Metal und Non-Metal sowie zu den jeweiligen Problemen.

* [Legacy Metal](https://github.com/dortania/OpenCore-Legacy-Patcher/issues/1008)
* [Non-Metal](https://github.com/dortania/OpenCore-Legacy-Patcher/issues/108)

::: info AMD Vega auf T2-Macs

Native Metal-3-Beschleunigung für die Radeon Pro Vega 56 am 5K-Display ist auf dem iMac Pro (2017, `iMacPro1,1`) unter macOS Tahoe mit versiegeltem System-Volume auf Hardware bestätigt. Vega 16/20 im MacBook Pro (15 Zoll, 2018 und 2019, `MacBookPro15,3`) ist bisher noch nicht auf Hardware getestet.

:::
