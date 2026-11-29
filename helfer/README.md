# Helfer

Alle Helfer über **Einstellungen → Geräte & Dienste → Helfer → Helfer erstellen** anlegen. Die Namen ergeben die Entitäts-IDs, die Automationen und Dashboard erwarten.

| Entität | Typ | Einstellungen |
|---|---|---|
| `input_text.kuchenglotze_meldung_titel` | Text | Name „Küchenglotze Meldung Titel“, max. 100 Zeichen |
| `input_text.kuchenglotze_meldung_text` | Text | Name „Küchenglotze Meldung Text“, max. 255 Zeichen |
| `input_text.kuchenglotze_meldung_icon` | Text | Name „Küchenglotze Meldung Icon“, max. 100 Zeichen |
| `timer.kuchenglotze_meldung` | Timer | Name „Küchenglotze Meldung“, Dauer egal (setzt das Skript) |
| `input_text.kuchenglotze_live_kamera` | Text | Name „Küchenglotze Live-Kamera“, Werte: `aus`, `drucker_1`, `drucker_2` |
| `input_boolean.batterie_warnung_bestatigt` | Schalter | Name „Batterie-Warnung bestätigt“ |
| `sensor.batterie_probleme` | Template → Sensor | Name „Batterie-Probleme“, Zustandsvorlage = Inhalt von [`batterie-probleme.jinja`](batterie-probleme.jinja) |
| `zone.fast_zuhause` | Zone | Name „Fast zuhause“, passiv, Radius 1000 m um das Haus |
| `sensor.bilderrahmen` | Integration *Folder* | Pfad `/media/bilderrahmen` (liefert `number_of_files`) |

## Medienordner

Fotos liegen lokal (keine Cloud) in:

- `/media/bilderrahmen` – wird im Bilderrahmen gezeigt
- `/media/bilderrahmen_pause` – pausierte Fotos

Dateinamen-Schema (vom Node-RED-Flow erzeugt): `JJJJMMTThhmmss_xxxx_von-Name__originalname.jpg` – daraus liest die Karte Datum und „hochgeladen von“.

## Batterie-Wächter

`sensor.batterie_probleme` überwacht alle `binary_sensor.heizung_*_battery_low` (Zigbee2MQTT-Thermostate):
- Batterie schwach → „Name (Batterie schwach)“
- länger als 2 Std. nicht erreichbar → „Name (keine Verbindung)“ (erfordert in Zigbee2MQTT die Verfügbarkeits-Überwachung)
- alles gut → `ok`
