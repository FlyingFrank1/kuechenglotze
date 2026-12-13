# Helfer

Der Installer legt alle Helfer selbst an. Manuell: **Einstellungen → Geräte & Dienste → Helfer → Helfer erstellen**. Die Namen ergeben die Entitäts-IDs, die Automationen und Dashboard erwarten. `__INFO_KUERZEL__` ist der Name des Displays in Kleinbuchstaben ohne Umlaute und Leerzeichen (z. B. „Flur TV“ → `flur_tv`). Gibt es mehrere Displays, hat jedes seine eigenen Meldungs-Helfer.

| Entität | Typ | Einstellungen |
|---|---|---|
| `input_text.__INFO_KUERZEL___meldung_titel` | Text | Name „<Name des Displays> Meldung Titel“, max. 100 Zeichen |
| `input_text.__INFO_KUERZEL___meldung_text` | Text | Name „<Name des Displays> Meldung Text“, max. 255 Zeichen |
| `input_text.__INFO_KUERZEL___meldung_icon` | Text | Name „<Name des Displays> Meldung Icon“, max. 100 Zeichen |
| `timer.__INFO_KUERZEL___meldung` | Timer | Name „<Name des Displays> Meldung“, Dauer egal (setzt das Skript) |
| `input_text.__INFO_KUERZEL___live_kamera` | Text | Name „<Name des Displays> Live-Kamera“, Startwert `aus` (nur Druck-Livebild) |
| `input_boolean.infodisplay_cartoons` | Schalter | Name „Infodisplay Cartoons“ (nur Cartoons, für alle Displays gemeinsam) |
| `input_boolean.batterie_warnung_bestatigt` | Schalter | Name „Batterie-Warnung bestätigt“ |
| `sensor.batterie_probleme` | Template → Sensor | Name „Batterie-Probleme“, Zustandsvorlage = Inhalt von [`batterie-probleme.jinja`](batterie-probleme.jinja) |
| `zone.fast_zuhause` | Zone | Name „Fast zuhause“, passiv, Radius 1000 m um das Haus (nur „Bei Annäherung einschalten“) |

Die Sensoren für Termine und Unterrichtsausfall kommen aus den YAML-Paketen in [`pakete/`](../pakete).

## Medienordner

Fotos liegen lokal (keine Cloud) in:

- `/media/bilderrahmen` – wird im Bilderrahmen gezeigt
- `/media/bilderrahmen_pause` – pausierte Fotos

Dateinamen-Schema (vom Node-RED-Flow erzeugt): `JJJJMMTThhmmss_xxxx_von-Name__originalname.jpg` – daraus liest die Karte Datum und „hochgeladen von“.

## Batterie-Wächter

`sensor.batterie_probleme` überwacht alle binären Sensoren, deren Entitäts-ID auf das Muster `__INFO_BATTERIE_MUSTER__` passt (Vorgabe im Installer: `binary_sensor\.heizung_.*_battery_low$`, z. B. Zigbee2MQTT-Thermostate):
- Batterie schwach → „Name (Batterie schwach)“
- länger als 2 Std. nicht erreichbar → „Name (keine Verbindung)“ (erfordert in Zigbee2MQTT die Verfügbarkeits-Überwachung)
- alles gut → `ok`
