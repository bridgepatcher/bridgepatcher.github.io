# macOS Tahoe

<img width="1064" height="370" alt="macOS Tahoe" src="../images/macos-tahoe.png" />

*Da sind wir nun – das letzte für Intel-Macs*

macOS 26 Tahoe ist das letzte große macOS-Release, das Apple für Intel-Macs ausliefert. Es lässt eine große Zahl von Intel-Macs fallen, die meisten davon mit T2-Sicherheitschip – deshalb ist es der Hauptfokus von BridgePatcher.

Die Unterstützung für macOS Tahoe in BridgePatcher befindet sich derzeit im **Beta**-Stadium (`4.0.0 beta 1` / `4.0.0.2001000`). Rechne mit Fehlern, sichere vorher deine Daten und melde Probleme bitte in den [GitHub Discussions](https://github.com/bridgepatcher/BridgePatcher/discussions).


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
| MacBook Pro (2008–2020) | `MacBookPro4,1` – `MacBookPro15,4`, `MacBookPro16,3` | `MacBookPro15,x` & `16,3` sind T2-Macs (Beta); `16,1`, `16,2`, `16,4` laufen nativ mit Tahoe |
| Mac mini (2009–2018) | `Macmini3,1` – `Macmini8,1` | `Macmini8,1` ist ein T2-Mac (Beta) |
| iMac (2007–2019) | `iMac7,1` – `iMac19,2` | `iMac20,1` / `20,2` laufen nativ mit Tahoe |
| iMac Pro (2017) | `iMacPro1,1` | T2-Mac (Beta); keine Vega-Grafikbeschleunigung |
| Mac Pro (2008–2013) | `MacPro3,1` – `MacPro6,1` | `MacPro7,1` läuft nativ mit Tahoe |
| Xserve (2008–2009) | `Xserve2,1` – `Xserve3,1` | Non-Metal-Root-Patches |

Auf Macs **ohne** T2-Chip kann BridgePatcher macOS Tahoe installieren und Root-Patches anwenden, einige Herausforderungen bleiben jedoch bestehen (siehe unten).

Auf **T2-Macs** kann BridgePatcher (ab `4.0.0 beta 1`) macOS Tahoe installieren und bis zum Schreibtisch starten. In-Place-Upgrades über Sequoia funktionieren noch nicht zuverlässig – installiere Tahoe stattdessen auf einem **separaten APFS-Volume**. Den aktuellen Stand und modellspezifische Hinweise findest du unten unter [T2-Sicherheitschip](#t2-sicherheitschip) sowie unter [T2-Macs und macOS Tahoe](MODELS.md#t2-macs-und-macos-tahoe).

## Nicht funktionierende Funktionen

Auf den meisten gepatchten Macs funktionieren iPhone-Synchronisierung (iPhone Mirroring) und Apple Intelligence nicht.

iPhone Mirroring benötigt den T2 zur Attestierung und Apple Intelligence eine NPU, die es nur bei Apple Silicon gibt. Da es sich um Hardwareanforderungen handelt, kann der Patcher dafür keine Lösung bieten.

## Probleme

* [T2-Sicherheitschip](#t2-sicherheitschip)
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

Inzwischen läuft auch die Installation vollständig durch, und nicht unterstützte T2-Macs starten bis zum Schreibtisch (einschließlich Softwareupdate- und Cryptex-Updates ab `T2TahoeFixup 1.1.8` in `4.0.0 beta 1`). Rechne weiterhin mit Fehlern, während an den verbleibenden Problemen gearbeitet wird.

::: warning Separates APFS-Volume empfohlen
In-Place-Upgrades über ein bestehendes macOS-Sequoia-Volume funktionieren auf T2-Macs noch nicht zuverlässig. Lege im Festplattendienstprogramm ein neues APFS-Volume (im bestehenden Container) an, damit deine Sequoia-Installation unberührt bleibt, und sichere vorher wichtige Daten.
:::

**WLAN und Root-Patching auf T2-Macs:**

* **`BCM4364`-Modelle (`MacBookPro15,1`, `MacBookPro15,2`, `MacBookPro15,3`, `Macmini8,1`, `iMacPro1,1`):** WLAN, Bluetooth und T2-Audio funktionieren nativ mit den eingebauten Tahoe-Treibern (Vega-Grafikbeschleunigung steht weiterhin nicht zur Verfügung; siehe unten). **Führe auf diesen Modellen kein Post-Install-Root-Patching aus**, damit das signierte System-Volume (SSV) versiegelt bleibt.
* **`BCM4355`-Modelle (`MacBookAir8,1`, `MacBookAir8,2`):** Ab `4.0.0 beta 1` (`4.0.0.2001000`) stellt OpenCore das WLAN ohne Änderung am System-Volume über `T2WLANInjector`, `T2WLANHashstore` und `T2TahoeFixup 1.1.8` wieder her. Starte BridgePatcher mit `--stage_t2_wifi_firmware`, um geprüfte WLAN-Firmware aus einer vorhandenen macOS-12–15-Installation nach `/usr/local/share/firmware/wifi` zu kopieren.
* **`BCM4377b`-Modelle (`MacBookPro15,4`, `MacBookPro16,3`, `MacBookAir9,1`):** Prüfsumme und Tests der WLAN-Firmware laufen noch; die WLAN-Kexts werden für diese Modelle noch nicht geladen.

Wenn du beim Testen helfen oder Ergebnisse teilen möchtest, nutze bitte die [GitHub Discussions](https://github.com/bridgepatcher/BridgePatcher/discussions).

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

::: warning AMD Vega auf T2-Macs

Grafikbeschleunigung für die AMD-Vega-GPUs im iMac Pro (2017) und im MacBook Pro mit Vega (15 Zoll, 2018 und 2019) wird unter Tahoe derzeit nicht bereitgestellt.

:::
