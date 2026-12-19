#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")"
sdk=${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}
tools=${BUILD_TOOLS:-$sdk/build-tools/36.0.0}
api=${ANDROID_JAR:-$sdk/platforms/android-36/android.jar}
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p "$work/classes" "$work/dex" build
if command -v javac >/dev/null; then compiler=(javac); else compiler=(java com.sun.tools.javac.Main); fi
"${compiler[@]}" -source 8 -target 8 -classpath "$api" -d "$work/classes" android/Reader.java
"$tools/d8" --min-api 26 --lib "$api" --output "$work/dex" "$work"/classes/org/scripture/kjvreader/*.class
"$tools/aapt2" compile --dir android/res -o "$work/res.zip"
"$tools/aapt2" link -I "$api" --manifest android/AndroidManifest.xml -A shared -o "$work/unsigned.apk" "$work/res.zip"
TZ=UTC touch -t 200001010000 "$work/dex/classes.dex"
TZ=UTC zip -Xjq "$work/unsigned.apk" "$work/dex/classes.dex"
"$tools/zipalign" -f 4 "$work/unsigned.apk" build/scripture-unsigned.apk
