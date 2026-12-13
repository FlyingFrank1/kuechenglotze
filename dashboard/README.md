# Dashboard-Vorlage

`infodisplay.yaml` ist eine Vorlage. Der Installer füllt sie aus – diese Seite beschreibt die Platzhalter für alle, die lieber von Hand installieren.

## Platzhalter

| Platzhalter | Inhalt |
|---|---|
| `__INFO_KIOSK_BENUTZER__` | Liste der HA-Benutzernamen (klein geschrieben), für die der Kiosk-Modus gilt, z. B. `[kiosk]` |
| `__INFO_THEME__` | Name eines Themes für die Info-Ansicht – Zeile löschen, wenn du keins willst |
| `__INFO_EINKAUF__` | Einkaufsliste (`todo.…`) – ohne Liste das ganze Feld `einkauf` löschen |
| `__INFO_HEIZUNGEN_JINJA__` | Liste der Heizungen, z. B. `["climate.wohnzimmer", "climate.bad"]` |
| `__INFO_UPDATE_INFO__` / `__INFO_UPDATE_BILD__` | Listen der Entitäten, bei deren Änderung die Karten neu zeichnen (`sun.sun` plus alles aus der Konfiguration unten) |
| `__INFO_KAMERA_KARTEN__` | Pro Drucker eine Karte aus `kamera-karte.yaml` – ohne Druck-Livebild die Zeile löschen |
| `__INFO_CONFIG__` | Konfigurations-Objekt (JavaScript), steht in drei Karten – überall dasselbe |

## Konfigurations-Objekt

Alles außer `wetter` ist optional (`null`, leerer Text oder leere Liste = wird nicht angezeigt).

```js
{
  wetter: 'weather.zuhause',
  abfall: 'sensor.abfall_naechste',            // Zustand wie bei Waste Collection Schedule: „Gelb in 2 Tagen (Mo, 15.12.)“, Attribut daysTo
  einkauf: 'todo.einkaufsliste',
  bus: { sensor: 'sensor.haltestelle', name: 'Der Schulbus', von: '06:30', bis: '07:30', nur_werktags: true, live: false },
  termine: { heute: 'sensor.termine_heute', morgen: 'sensor.termine_morgen', morgen_ab_stunde: 16,
             bereitschaft: 'Rufbereitschaft', bereitschaft_ende_stunde: 12 },
  schule: { kinder: [{ name: 'Ben', sensor: 'sensor.infodisplay_ausfaelle_ben' }], arbeiten: 'sensor.infodisplay_arbeiten_morgen' },
  geraete: [
    { name: 'Waschmaschine', icon: 'mdi:washing-machine', farbe: '#64b5f6',
      status: 'sensor.waschmaschine_status', aktiv: ['run', 'pause'],   // aktiv leer = alles außer off/idle/free/standby
      fortschritt: 'sensor.waschmaschine_fortschritt',                 // Prozent
      rest: 'sensor.waschmaschine_restzeit', rest_einheit: 'h',         // min | h | s
      endzeit: 'sensor.waschmaschine_ende',                             // Zeitstempel, falls keine Restzeit
      laufzeit: 'sensor.…',                                             // bisherige Laufzeit → Fortschritt, falls kein Prozent-Sensor
      nur_mit_restzeit: false }
  ]
}
```

- **Bus:** Sensor mit Attribut `departures` (Liste mit `planned_time`, `delay`, `is_realtime`), z. B. aus der Integration *Open Public Transport*. `live: false` zeigt nur den Fahrplan – sicherer, wenn die Echtzeitdaten deines Verkehrsverbunds unzuverlässig sind.
- **Termine/Schule:** Die Sensoren entstehen aus den Paketen in [`pakete/`](../pakete).
- **Bereitschaft:** Ein mehrtägiger Termin mit genau diesem Titel erscheint als „noch X Tage Bereitschaft“ und verschwindet am letzten Tag zur angegebenen Stunde.
