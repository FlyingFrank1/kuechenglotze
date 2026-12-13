# Infodisplay – Home-Assistant-Infodisplay für jeden Fernseher mit Fire TV

Ein Fernseher oder Monitor mit Fire-TV-Stick wird zum Infodisplay und digitalen Bilderrahmen für die Familie – in der Küche, im Flur, in der Werkstatt. Mehrere Displays sind kein Problem: Jedes bekommt seinen eigenen Namen, eigene Eilmeldungen und eigene Automationen.

- **Bilderrahmen** mit Familienfotos (WallPanel), dezente Infos: Uhr, Datum, Wetter, unten eine **Laufschrift** (Bauchbinde) mit Tonne, Einkaufsliste, Terminen, Bus und Unterrichtsausfällen
- **Eilmeldungen** im TV-Nachrichten-Stil (rote „EILMELDUNG“-Leiste) – jede Handy-Push wird automatisch gespiegelt
- **Restlaufzeit-Balken** für laufende Geräte (Waschmaschine, Spülmaschine, 3D-Drucker, E-Auto …)
- **Druck-Livebild**: kurz vor Druckende wird die Druckerkamera zum Hintergrund
- **Termine** von heute und (ab dem Nachmittag) von morgen, inkl. „noch X Tage Bereitschaft“
- **Bus-Abfahrt** am Morgen nach Fahrplan (optional mit Verspätung)
- **Unterrichtsausfall** aus WebUntis als Eilmeldung, Push und in der Laufschrift
- **NICHTLUSTIG-Cartoons** jeden Morgen frisch im Bilderrahmen (abschaltbar)
- **Foto-Verwaltung** in der HA-App: Hochladen (auch unterwegs), Pausieren, Löschen, „hochgeladen von …“ auf Tesastreifen
- **Automatisches Ein/Aus**: an bei Annäherung, Mo–Fr 06:00, Sa/So 09:00 · aus, wenn alle weg sind
- **Zurück zum Kiosk**: Fully kommt nach ein paar Minuten wieder nach vorn, außer es läuft ein Film
- **Batterie-Wächter** für Thermostate mit Push + Eilmeldung bis zur Bestätigung

Alles ist modular – was du nicht brauchst, lässt du weg.

> Entstanden an einem alten Küchenfernseher; Stand aus dem laufenden System, Export 13.12.2026. Alle persönlichen Werte sind durch `__INFO_…__`-Platzhalter ersetzt.

---

## Installation mit dem Installer (empfohlen)

1. **Voraussetzungen** (siehe unten) installieren.
2. [`installer/infodisplay-installer.html`](installer/infodisplay-installer.html) nach `/config/www/` kopieren (z. B. mit dem File editor oder Samba).
3. Im Browser öffnen: `http://<dein-HA>:8123/local/infodisplay-installer.html` – als Administrator in HA angemeldet. Deine Anmeldung wird übernommen; alternativ geht ein langlebiges Zugriffstoken.
4. Namen für das Display vergeben (z. B. „Küche“ oder „Flur-TV“) und das Formular ausfüllen. Fast alles wählst du aus Listen mit deinen eigenen Entitäten. Module, die du nicht willst, einfach ausgeschaltet lassen.
5. **Vorschau** prüfen → **Installieren**. Angelegt werden Helfer, Skripte, Automationen, das Dashboard des Displays und die beiden Karten. Was es schon gibt, wird übersprungen (außer du kreuzt „überschreiben“ an). Der Installer kann gefahrlos mehrfach laufen.
6. **Restliche Schritte** – der Installer zeigt alles fertig ausgefüllt zum Kopieren an:
   - Node-RED-Flow für die Foto-Verwaltung importieren (mit passender, zufälliger Webhook-ID)
   - YAML-Pakete nach `/config/packages/` (nur für Termine, Unterrichtsausfall, Cartoons)
   - Fire TV einrichten, siehe [`fire-tv/README.md`](fire-tv/README.md)
   - In einem beliebigen Dashboard die Karte `type: custom:bilderrahmen-card` einfügen
7. **Weiteres Display?** Installer erneut öffnen, anderen Namen und anderen Fire TV wählen, installieren. Gemeinsame Teile (Karten, Foto-Ordner, Batterie-Push, Cartoons) werden dabei übersprungen. Beim Unterrichtsausfall die Push-Handys nur bei einem Display eintragen, sonst kommt die Push doppelt.
8. Danach die Datei `infodisplay-installer.html` wieder aus `/config/www/` löschen.

Die Einstellungen kannst du im Installer als Datei sichern und später wieder laden, z. B. um nach einem Update erneut zu installieren.

---

## Voraussetzungen

**Hardware:** Fire-TV-Stick am TV, **eigenes Netzteil** für den Stick (nicht über den USB-Port des Fernsehers – der schaltet sonst den Stick mit ab).

**Home Assistant (getestet mit 2026.12):**
- Integrationen: *Android Debug Bridge* (`androidtv`) für den Stick, *Node-RED Companion*; optional die TV-Integration (z. B. *Samsung Smart TV*) zum Ausschalten
- HACS: **button-card**, **WallPanel**, **Kiosk Mode**
- App (Add-on): **Node-RED**
- Auf dem Stick: **Fully Kiosk Browser** (Plus-Lizenz)
- Je nach Modul: *WebUntis* (HACS, Unterrichtsausfall), *Open Public Transport* (HACS, Bus), eine Kalender-Integration (Termine), *Waste Collection Schedule* (Tonne)

---

## Dateien

| Bereich | Datei | Zweck |
|---|---|---|
| Installer | [`installer/infodisplay-installer.html`](installer/infodisplay-installer.html) | Fertiger Installer (eine Datei, enthält alle Vorlagen) |
| | [`installer/src/installer.html`](installer/src/installer.html), [`tools/build_installer.py`](tools/build_installer.py) | Quelltext; `python3 tools/build_installer.py` baut den Installer aus den Vorlagen neu |
| Dashboard | [`dashboard/infodisplay.yaml`](dashboard/infodisplay.yaml) | Dashboard-Vorlage (Bilderrahmen, Eilmeldung, Laufschrift, Restlaufzeit, Info-Ansicht) – Platzhalter in [`dashboard/README.md`](dashboard/README.md) |
| | [`dashboard/kamera-karte.yaml`](dashboard/kamera-karte.yaml) | Livebild-Karte, einmal pro Drucker |
| Karten | [`karten/bilderrahmen-card.js`](karten/bilderrahmen-card.js) | Foto-Verwaltung (Upload mit Verkleinerung auf 2560 px, Pausieren, Löschen, Cartoon-Schalter) |
| | [`karten/infodisplay-uhr-card.js`](karten/infodisplay-uhr-card.js) | Schlichte Uhr ohne Kartenrahmen |
| Node-RED | [`node-red/bilderrahmen-flow.json`](node-red/bilderrahmen-flow.json) | Webhook-Flow: Fotos speichern / verschieben / löschen in `/media/bilderrahmen` |
| Automationen | [`automationen/infodisplay_an_kiosk.yaml`](automationen/infodisplay_an_kiosk.yaml) | TV an + Fully starten (Annäherung, Heimkehr, Mo–Fr 06:00, Sa/So 09:00) |
| | [`automationen/infodisplay_aus.yaml`](automationen/infodisplay_aus.yaml) | TV + Stick aus, wenn 10 min niemand zu Hause ist |
| | [`automationen/infodisplay_zurueck_zum_kiosk.yaml`](automationen/infodisplay_zurueck_zum_kiosk.yaml) | Holt Fully zurück, wenn keine Wiedergabe läuft |
| | [`automationen/infodisplay_kiosk_nach_neustart.yaml`](automationen/infodisplay_kiosk_nach_neustart.yaml) | Fully nach Neustart/Stromausfall des Sticks starten |
| | [`automationen/infodisplay_push_als_eilmeldung.yaml`](automationen/infodisplay_push_als_eilmeldung.yaml) | Spiegelt jede `notify.mobile_app_*`-Push als Eilmeldung |
| | [`automationen/infodisplay_meldungen.yaml`](automationen/infodisplay_meldungen.yaml) | Eigene Eilmeldungen ohne Push (Kaffee, Heimkehr, E-Auto geladen) |
| | [`automationen/infodisplay_druck_livebild.yaml`](automationen/infodisplay_druck_livebild.yaml) | Druck-Livebild, eine Automation pro Drucker |
| | [`automationen/infodisplay_unterrichtsausfall.yaml`](automationen/infodisplay_unterrichtsausfall.yaml) | Unterrichtsausfall → Eilmeldung + Push, eine Automation pro Kind und Display |
| | [`automationen/infodisplay_cartoons.yaml`](automationen/infodisplay_cartoons.yaml) | Cartoons täglich um 04:00 holen bzw. entfernen |
| | [`automationen/infodisplay_fire_tv_nicht_erreichbar.yaml`](automationen/infodisplay_fire_tv_nicht_erreichbar.yaml) | Push, wenn der Stick 30 min nicht erreichbar ist |
| | [`automationen/infodisplay_batterie_push.yaml`](automationen/infodisplay_batterie_push.yaml) | Batterie-Push mit „Gesehen“-Knopf, Erinnerung 18 Uhr |
| | [`automationen/infodisplay_batterie_eilmeldung.yaml`](automationen/infodisplay_batterie_eilmeldung.yaml) | Batterie-Eilmeldung alle 30 min bis zur Bestätigung |
| Skripte | [`skripte/infodisplay_meldung_anzeigen.yaml`](skripte/infodisplay_meldung_anzeigen.yaml) | Zentrale Eilmeldung (Titel, Text, Icon, Dauer) |
| | [`skripte/infodisplay_batterie_push_senden.yaml`](skripte/infodisplay_batterie_push_senden.yaml) | Batterie-Push senden |
| Pakete | [`pakete/infodisplay_termine.yaml`](pakete/infodisplay_termine.yaml) | Sensoren „Termine heute/morgen“ aus einem Kalender |
| | [`pakete/infodisplay_schule.yaml`](pakete/infodisplay_schule.yaml) | Ausfall-Sensoren je Kind (WebUntis) und „Arbeiten morgen“ |
| | [`pakete/infodisplay_cartoons.yaml`](pakete/infodisplay_cartoons.yaml) | Shell-Befehle für die Cartoons |
| Helfer | [`helfer/README.md`](helfer/README.md), [`helfer/batterie-probleme.jinja`](helfer/batterie-probleme.jinja) | Alle Helfer mit Einstellungen, Vorlage für `sensor.batterie_probleme` |
| Fire TV | [`fire-tv/README.md`](fire-tv/README.md) | Stick-Einrichtung per ADB, Stolperfallen |

---

## Manuelle Installation

Wer keinen Installer will: Alle Dateien sind Vorlagen mit Platzhaltern der Form `__INFO_NAME__`.

1. Helfer anlegen ([`helfer/README.md`](helfer/README.md)).
2. Karten als Ressource einbinden (Dateien nach `/config/www/`, als JavaScript-Modul `/local/…js` eintragen). In `bilderrahmen-card.js` `__INFO_WEBHOOK_ID__` durch eine lange, zufällige ID ersetzen, z. B. `bilderrahmen_` + 32 Hex-Zeichen – **dieselbe** ID im Node-RED-Flow. Wer die ID kennt, kann ohne Anmeldung Fotos hochladen und löschen → geheim halten.
3. Node-RED-Flow importieren, HA-Server wählen, Deploy.
4. Skripte und Automationen per „In YAML bearbeiten“ anlegen. Einträge mit `info_wenn:` gehören zu optionalen Teilen: ganz löschen, wenn du den Teil nicht nutzt, sonst nur die Zeile `info_wenn:` entfernen.
5. Dashboard mit eigenem URL-Pfad (mit Bindestrich, z. B. `infodisplay-kueche`) anlegen, Platzhalter laut [`dashboard/README.md`](dashboard/README.md) ersetzen, im Raw-Konfigurationseditor einfügen.
6. Bei Bedarf die Pakete aus [`pakete/`](pakete) nach `/config/packages/` legen.

Häufige Platzhalter:

| Platzhalter | Ersetzen durch |
|---|---|
| `__INFO_FIRE_TV__` | Media-Player des Sticks (ADB-Integration) |
| `__INFO_TV__` | Media-Player des Fernsehers (optional) |
| `__INFO_HA_URL__` | Adresse, unter der der Stick HA erreicht, z. B. `http://192.168.1.10:8123` |
| `__INFO_HANDY__` | Notify-Dienst ohne `notify.`, z. B. `mobile_app_mein_handy` |
| `__INFO_PERSONEN__` | Liste der Personen im Haushalt |
| `__INFO_WEBHOOK_ID__` | Geheime Webhook-ID (siehe oben) |

---

## Bekannte Eigenheiten

- **Mehrfachauswahl beim Foto-Upload** funktioniert in der Android-Companion-App nicht (WebView liefert die Auswahl nicht zurück) – die Karte lädt deshalb ein Foto pro Tippen hoch.
- **CEC-Ausschalten** klappt mit diesem TV nicht: Der Stick schickt beim Einschlafen kein Standby. Ausgeschaltet wird der Samsung deshalb direkt über die Samsung-TV-Integration – das setzt voraus, dass der TV im Netzwerk erreichbar ist (feste IP / LAN-Kabel empfohlen).
- Der Stick meldet an HA nie „playing“ – ob ein Film läuft, prüft „Zurück zum Kiosk“ per ADB über die Media-Session der Vordergrund-App.
- Fire OS zeigt nach Neustarts ggf. „Fernbedienung nicht erkannt“ – wird von der Neustart-Automation per ADB bestätigt.
