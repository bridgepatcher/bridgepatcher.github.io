# macOS-Installer erstellen

In diesem Dokument geht es darum, den macOS-Installer herunterzuladen und auf einen USB-Stick zu schreiben. Wenn du macOS auf einem anderen System installieren möchtest als dem, auf dem du gerade arbeitest, wähle am besten jetzt schon vor dem Fortfahren das Mac-Modell über die Schaltfläche **Model** im Hauptmenü aus, damit das automatische Root-Patching später korrekt funktioniert.

* Hinweis: Ein 32-GB-Stick wird empfohlen – bei neueren Versionen von Sonoma und Sequoia passen Installer und Patches nicht mehr auf einen 16-GB-Stick. Für ältere Versionen kann ein 16-GB-Stick funktionieren.

Bevor du fortfährst, lies bitte die Anforderungen an die Anwendung und an die Erstellung des macOS-Installers [in der FAQ.](FAQ.md#anforderungen-der-app) Neuere macOS-Versionen setzen ein neueres Host-Betriebssystem voraus, bevor du einen Installer erstellen kannst. Das liegt an den Anforderungen von Apples `createinstallmedia`-Werkzeug, auf dem BridgePatcher aufbaut.


## Installer herunterladen

Zuerst brauchst du die App:

* [BridgePatcher Release-Apps](https://github.com/bridgepatcher/BridgePatcher/releases)

Öffne die App nach dem Herunterladen, und du solltest vom Hauptmenü begrüßt werden.

Wähle zuerst die Schaltfläche „Create macOS Installer“. Dir werden dann zwei Optionen angeboten.

Für dieses Beispiel gehen wir davon aus, dass du einen Installer brauchst. Wähle „Download macOS installer“, um eine Liste der Installer zu erhalten. Klicke auf die Version, die du herunterladen möchtest.

| Hauptmenü | Menü zur Installer-Erstellung | Verfügbare Installer |
| :--- | :--- | --- |
| ![BridgePatcher-GUI Hauptmenü](../images/OCLP-GUI-Main-Menu.png) | ![BridgePatcher-GUI Menü zur Installer-Erstellung](../images/OCLP-GUI-Create-Installer-Menu.png) | ![BridgePatcher-GUI Liste verfügbarer Installer](../images/OCLP-GUI-Installer-Download-Listed-Products.png) |


## Installer erstellen

Sobald der Download abgeschlossen ist, kannst du den Installer auf einen USB-Stick schreiben.

* Hinweis: Der gesamte USB-Stick wird formatiert.

::: info T2-Macs bei der Installation von macOS Tahoe
Auf unter Tahoe weggefallenen T2-Macs muss der macOS-Tahoe-Installer immer über OpenCore (`EFI Boot`) von einem bootfähigen Installationsmedium gestartet werden. Öffne `Install macOS Tahoe.app` nicht direkt in macOS Sequoia oder Sonoma: `T2TahoeFixup` setzt absichtlich `MinKernel 25.0.0`, damit native Dual-Boot-Installationen von Sequoia oder Sonoma ihre echte Hardware-Identität behalten, weshalb die Installer-App unter Darwin 24 meldet, dass das Update nicht mit diesem Mac kompatibel ist. In der [Anleitung für T2-Macs](./T2.md) findest du die vollständigen Schritte, einschließlich einer optionalen Methode über eine temporäre interne HFS+-Partition, falls kein USB-Stick vorhanden ist.
:::

| Heruntergeladenen Installer wählen | Zu formatierendes Laufwerk wählen |
| :--- | :--- |
| <img src="../images/OCLP-GUI-Installer-Select-Local-Installer.png" alt="Lokalen Installer wählen" width="600" /> | <img src="../images/OCLP-GUI-Installer-Format-USB.png" alt="Zu formatierendes Laufwerk wählen" width="600" /> |


Jetzt beginnt der Patcher, den Installer auf den Stick zu schreiben!

| Schreibvorgang | Erfolgsmeldung | Schreibvorgang abgeschlossen |
| :--- | :--- | :--- |
| ![](../images/OCLP-GUI-Installer-Flashing-Process.png) | ![](../images/OCLP-GUI-Installer-Sucess-Prompt.png)<br>*Screenshot: Dokumentation von Dortanias OpenCore Legacy Patcher.* | ![](../images/OCLP-GUI-Installer-Finished-Script.png) |

::: tip Nächster Schritt
Wenn du fertig bist, geht es weiter mit [OpenCore erstellen und installieren](./BUILD.md).
:::
