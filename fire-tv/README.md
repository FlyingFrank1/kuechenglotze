# Fire-TV-Stick einrichten

> Wichtig, wenn mehrere Fire-TV-Sticks im Haus sind: vor jedem ADB-Befehl prüfen, dass `FIRE_TV_IP` wirklich der richtige Stick ist.

## 1. ADB aktivieren und in HA einbinden

Am Stick: *Einstellungen → Mein Fire TV → Entwickleroptionen → ADB-Debugging: an*.
In HA die Integration **Android TV Remote / ADB** (`androidtv`) mit `FIRE_TV_IP` einrichten → diese Entität wählst du im Installer als „Fire-TV-Stick“.

## 2. Fully Kiosk installieren

APK per ADB auf den Stick bringen (z. B. über `androidtv.upload` + `pm install`), Plus-Lizenz aktivieren.
Start-URL: `http://HA_IP:8123/__INFO_DASHBOARD_URL__/info` (der Installer zeigt sie dir fertig an) (http, nicht https – sonst SSL-Fehler).
In Fully als eigener HA-Benutzer anmelden (der Benutzer steht in `kiosk_mode` des Dashboards).

Fully per ADB starten (funktioniert auf Fire OS 8 zuverlässiger als `monkey` oder `select_source`):

```sh
am start -n de.ozerov.fully/.MainActivity
```

## 3. Einstellungen per ADB (einmalig)

Diese Befehle wurden über `androidtv.adb_command` abgesetzt:

```sh
# Ruhemodus des Sticks aus – nur HA schaltet ihn schlafen
settings put secure sleep_timeout 0
settings put system screen_off_timeout 2147483647

# Beim Einschlafen den TV per HDMI mit ausschalten (bei diesem Samsung wirkungslos, schadet aber nicht)
settings put global hdmi_control_auto_device_off_enabled 1
```

## 4. Am Fernseher

- **Eco → Autom. Ausschalten: Aus** – sonst geht der Samsung nach einigen Stunden ohne Tastendruck aus.
- Feste IP im Router / LAN-Kabel, damit `media_player.turn_off` über die Samsung-Integration zuverlässig ankommt.

## Nützliche ADB-Befehle zur Fehlersuche

```sh
# Welche App ist vorne?
dumpsys window | grep mCurrentFocus

# Schläft der Stick?
dumpsys power | grep mWakefulness=

# Spielt die Vordergrund-App etwas ab? (state=3 = spielt, 2 = pausiert)
dumpsys media_session | grep -E 'package=|state=PlaybackState'

# CEC-Protokoll
dumpsys hdmi_control | grep 'Power Status'

# Screenshot (dann mit androidtv.download nach /media holen)
screencap -p /sdcard/screen.png
```
