set -eu
adb install app/build/outputs/apk/debug/app-debug.apk
adb shell am start -W com.retromanager.game/.MainActivity
sleep 8
pid=$(adb shell pidof com.retromanager.game | tr -d '\r')
adb forward tcp:9222 localabstract:webview_devtools_remote_$pid
timeout 45 node android-test.cjs
