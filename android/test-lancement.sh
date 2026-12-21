#!/bin/sh
# Lance l'appli deux fois sur l'émulateur et vérifie qu'elle ne plante pas.
APP=io.github.brzomar.wodtimer
adb install -r "$(find sortie -name '*debug.apk')" || exit 1
adb logcat -b crash -c
for essai in 1 2; do
  adb shell am force-stop $APP
  adb shell am start -W -n $APP/com.google.androidbrowserhelper.trusted.LauncherActivity || exit 1
  sleep 8
done
adb exec-out screencap -p > lancement.png
adb shell dumpsys activity activities | grep -i ResumedActivity
crash=$(adb logcat -b crash -d)
if echo "$crash" | grep -q "$APP"; then
  echo "$crash"
  echo "::error::L'appli plante au lancement."
  exit 1
fi
echo "Lancement sans plantage."
