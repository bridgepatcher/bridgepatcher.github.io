# Erste Schritte

BridgePatcher nutzt **OpenCore**, einen Bootmanager, der Daten im Arbeitsspeicher einschleust und patcht, statt die Firmware deines Macs zu verändern. Dadurch können nicht unterstützte Intel-Macs – einschließlich T2-Macs – neuere macOS-Versionen nahezu nativ starten und ausführen.

## Ablauf im Überblick

Sichere vor dem Start deine Daten und stelle sicher, dass dein Mac auf seiner neuesten nativen macOS-Version läuft, damit die Firmware aktuell ist.

1. **Kompatibilität und Anforderungen prüfen** – Prüfe dein Modell auf der Seite [Unterstützte Modelle](./MODELS.md) und lies die [FAQ](./FAQ.md). Wenn du macOS 26 Tahoe installieren möchtest, lies außerdem die Statusseite zu [macOS Tahoe](./TAHOE-DROP.md).
2. **macOS-Installer auf USB erstellen** – Folge der Anleitung [macOS-Installer erstellen](./INSTALLER.md) (ein USB-Stick mit mindestens 32 GB wird empfohlen).
3. **OpenCore erstellen und installieren** – Folge [OpenCore erstellen und installieren](./BUILD.md), um OpenCore auf dein Installationsmedium zu schreiben.
4. **Nur für T2-Macs** – Bevor OpenCore booten kann, deaktiviere in der macOS-Wiederherstellung den sicheren Start und SIP gemäß der [Anleitung für T2-Macs](./T2.md). Installiere macOS Tahoe auf einem T2-Mac auf einem **separaten APFS-Volume**, statt Sequoia direkt zu aktualisieren.
5. **OpenCore und macOS booten** – Folge der Anleitung [OpenCore und macOS booten](./BOOT.md).
6. **Nach der Installation** – Folge [Nach der Installation](./POST-INSTALL.md), um OpenCore auf das interne Laufwerk zu installieren und bei Bedarf Root-Patches anzuwenden (nicht unterstützte T2-Macs, deren Treiber unter Tahoe nativ laufen, sollten das Root-Patching überspringen, damit das System-Volume versiegelt bleibt).

## Hilfe benötigt?

Falls dir Begriffe unbekannt sind, hilft die Seite [BridgePatcher-Terminologie](./TERMS.md). Zur Fehlerbehebung sieh dir die folgenden Seiten an oder frag in den [GitHub Discussions](https://github.com/bridgepatcher/BridgePatcher/discussions) oder auf [r/BridgePatcher](https://www.reddit.com/r/BridgePatcher/):

* [Probleme mit der Anwendung](./TROUBLESHOOT-APP.md)
* [Booten, Installer und Sonstiges](./TROUBLESHOOT-MISC.md)
* [Non-Metal-Probleme](./TROUBLESHOOT-NONMETAL.md)
* [Hardware-Probleme](./TROUBLESHOOT-HARDWARE.md)

::: tip Nächster Schritt
Prüfe zunächst auf [Unterstützte Modelle](./MODELS.md), ob dein Mac unterstützt wird.
:::
