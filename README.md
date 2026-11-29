# Küchenglotze – Home-Assistant-Infodisplay auf einem alten Küchen-TV

Ein Samsung LED32 (2013) mit Fire-TV-Stick wird zum Infodisplay und digitalen Bilderrahmen für die Familie:

- **Bilderrahmen** mit Familienfotos (WallPanel), dezente Ecken-Infos: Uhr, Datum, Wetter, Tonne (nur Vortag/Abholtag), Einkaufsliste (nur wenn etwas drauf steht)
- **Eilmeldungen** im TV-Nachrichten-Stil (rote „EILMELDUNG“-Leiste, fährt von links ein) – jede Handy-Push wird automatisch gespiegelt
- **Restlaufzeit-Balken** oben links für laufende Geräte (Waschmaschine, Spülmaschine, 3D-Drucker, E-Auto beim Laden)
- **Druck-Livebild** der 3D-Drucker kurz vor Druckende als Vollbild
- **Foto-Verwaltung** in der HA-App: Hochladen (vom Handy, auch unterwegs), Pausieren, Löschen, „hochgeladen von …“ auf Tesastreifen
- **Automatisches Ein/Aus**: an bei Annäherung, Mo–Fr 06:00, Sa/So 09:00 · aus bei „Gute Nacht“ oder wenn alle weg sind
- **Zurück zum Kiosk**: Fully kommt nach ein paar Minuten wieder nach vorn, außer es läuft/pausiert ein Film
- **Batterie-Wächter** für die Heizungsthermostate mit Push + Eilmeldung bis zur Bestätigung

> Alle Dateien sind der Stand aus dem laufenden System (Export 29.11.2026). Private Werte sind durch Platzhalter ersetzt – siehe [Platzhalter](#platzhalter).

---

## Dateien

| Bereich | Datei | Zweck |
|---|---|---|
| Dashboard | [`dashboard/kuechen-glotze.yaml`](dashboard/kuechen-glotze.yaml) | Kompletter Dashboard-Code inkl. WallPanel-Bilderrahmen, Eilmeldung, Ecken-Infos, Restlaufzeit-Balken, Druck-Livebild |
| Karten | [`karten/bilderrahmen-card.js`](karten/bilderrahmen-card.js) | Eigene Lovelace-Karte zur Fotoverwaltung (Upload mit Verkleinerung auf 2560 px, Pausieren, Löschen) |
| | [`karten/kg-uhr-card.js`](karten/kg-uhr-card.js) | Schlichte Uhr ohne Kartenrahmen für den Bilderrahmen |
| Node-RED | [`node-red/bilderrahmen-flow.json`](node-red/bilderrahmen-flow.json) | Webhook-Flow: Fotos speichern / verschieben / löschen in `/media/bilderrahmen` |
| Automationen | [`automationen/kuchenglotze_an_kiosk.yaml`](automationen/kuchenglotze_an_kiosk.yaml) | TV an + Fully starten (Annäherung, Heimkehr, Mo–Fr 06:00, Sa/So 09:00) |
| | [`automationen/kuchenglotze_aus.yaml`](automationen/kuchenglotze_aus.yaml) | TV + Stick aus bei „Gute Nacht“ oder 10 min niemand zu Hause |
| | [`automationen/kuchenglotze_zuruck_zum_kiosk.yaml`](automationen/kuchenglotze_zuruck_zum_kiosk.yaml) | Holt Fully zurück, wenn keine Wiedergabe läuft |
| | [`automationen/kuchenglotze_kiosk_nach_neustart_starten.yaml`](automationen/kuchenglotze_kiosk_nach_neustart_starten.yaml) | Fully nach Neustart/Stromausfall des Sticks starten |
| | [`automationen/kuchenglotze_push_meldungen_als_eilmeldung.yaml`](automationen/kuchenglotze_push_meldungen_als_eilmeldung.yaml) | Spiegelt jede `notify.mobile_app_*`-Push als Eilmeldung |
| | [`automationen/kuchenglotze_meldungen.yaml`](automationen/kuchenglotze_meldungen.yaml) | Eigene Eilmeldungen ohne Push (Kaffee, Heimkehr, E-Auto mit kWh) |
| | [`automationen/kuchenglotze_druck_livebild.yaml`](automationen/kuchenglotze_druck_livebild.yaml) | Druck-Livebild ab 2 min Restzeit |
| | [`automationen/kuchenglotze_fire_tv_nicht_erreichbar_push.yaml`](automationen/kuchenglotze_fire_tv_nicht_erreichbar_push.yaml) | Push, wenn der Stick 30 min nicht erreichbar ist |
| | [`automationen/batterie_warnung_per_push.yaml`](automationen/batterie_warnung_per_push.yaml) | Batterie-Push mit „Gesehen“-Knopf, Erinnerung 18 Uhr |
| | [`automationen/batterie_eilmeldung_kuchenglotze.yaml`](automationen/batterie_eilmeldung_kuchenglotze.yaml) | Batterie-Eilmeldung alle 30 min bis Bestätigung |
| Skripte | [`skripte/kuechenglotze_meldung_anzeigen.yaml`](skripte/kuechenglotze_meldung_anzeigen.yaml) | Zentrale Eilmeldung (Titel, Text, Icon, Dauer) |
| | [`skripte/batterie_push_senden.yaml`](skripte/batterie_push_senden.yaml) | Batterie-Push senden |
| Helfer | [`helfer/README.md`](helfer/README.md) | Alle benötigten Helfer mit Einstellungen |
| | [`helfer/batterie-probleme.jinja`](helfer/batterie-probleme.jinja) | Vorlage für den Template-Sensor `sensor.batterie_probleme` |
| Fire TV | [`fire-tv/README.md`](fire-tv/README.md) | Stick-Einrichtung per ADB, Stolperfallen |

---

## Voraussetzungen

**Hardware:** Fire-TV-Stick (Fire OS 8) am TV, **eigenes Netzteil** für den Stick (nicht über den USB-Port des Fernsehers – der schaltet sonst den Stick mit ab).

**Home Assistant (getestet mit 2026.11):**
- Integrationen: *Android TV Remote / ADB* (`androidtv`), *Samsung Smart TV* (zum Ausschalten), *Folder* (Fotozähler), *Node-RED Companion*
- Marketplace/HACS: **button-card**, **WallPanel**, **Kiosk Mode**, **atmospheric-weather-card** (nur Info-Ansicht)
- App (Add-on): **Node-RED**
- Auf dem Stick: **Fully Kiosk Browser** (Plus-Lizenz)

---

## Installation (Kurzfassung)

1. **Helfer anlegen** – siehe [`helfer/README.md`](helfer/README.md).
2. **Karten einbinden** – Einstellungen → Dashboards → ⋮ → Ressourcen → *JavaScript-Modul*: beide Dateien aus `karten/` (z. B. nach `/config/www/` kopieren und als `/local/…js` eintragen).
3. **Node-RED-Flow importieren** – `node-red/bilderrahmen-flow.json` importieren, im Knoten „Bilderrahmen Webhook“ den HA-Server auswählen, Webhook-ID eintragen, *Deploy*.
4. **Dashboard anlegen** – neues Dashboard mit URL-Pfad `kuechen-glotze`, Raw-Konfiguration durch [`dashboard/kuechen-glotze.yaml`](dashboard/kuechen-glotze.yaml) ersetzen.
5. **Skripte und Automationen** aus `skripte/` und `automationen/` per „In YAML bearbeiten“ anlegen.
6. **Fotoverwaltung** – in einem beliebigen Dashboard eine Karte `type: custom:bilderrahmen-card` einfügen.
7. **Fire TV einrichten** – siehe [`fire-tv/README.md`](fire-tv/README.md).

---

## Platzhalter

| Platzhalter | Ersetzen durch |
|---|---|
| `HA_IP` | IP-Adresse von Home Assistant (in `kuchenglotze_an_kiosk.yaml`) |
| `FIRE_TV_IP` | IP-Adresse des Fire-TV-Sticks (nur Doku) |
| `bilderrahmen_DEINE_WEBHOOK_ID` | Eine lange, zufällige Webhook-ID – **identisch** in `bilderrahmen-card.js` und im Node-RED-Flow. Wer die ID kennt, kann ohne Anmeldung Fotos hochladen/löschen → geheim halten! |
| `notify.mobile_app_DEIN_HANDY` | Notify-Dienst des eigenen Handys |
| `KIOSK_BENUTZER` | HA-Benutzername, mit dem Fully auf dem Stick angemeldet ist (Kiosk Mode im Dashboard) |

Alle Entitäts-IDs sind neutralisiert (z. B. `person.person_1` … `person.person_4`, `weather.zuhause`, `sensor.waschmaschine_…`, `sensor.spuelmaschine_…`, `sensor.drucker_1_…`, `sensor.drucker_2_…`, `sensor.e_auto_…`, `climate.heizung_…`) und müssen an die eigenen Entitäten angepasst werden.

---

## Bekannte Eigenheiten

- **Mehrfachauswahl beim Foto-Upload** funktioniert in der Android-Companion-App nicht (WebView liefert die Auswahl nicht zurück) – die Karte lädt deshalb ein Foto pro Tippen hoch.
- **CEC-Ausschalten** klappt mit diesem TV nicht: Der Stick schickt beim Einschlafen kein Standby. Ausgeschaltet wird der Samsung deshalb direkt über die Samsung-TV-Integration – das setzt voraus, dass der TV im Netzwerk erreichbar ist (feste IP / LAN-Kabel empfohlen).
- Der Stick meldet an HA nie „playing“ – ob ein Film läuft, prüft „Zurück zum Kiosk“ per ADB über die Media-Session der Vordergrund-App.
- Fire OS zeigt nach Neustarts ggf. „Fernbedienung nicht erkannt“ – wird von der Neustart-Automation per ADB bestätigt.
