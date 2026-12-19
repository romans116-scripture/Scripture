# Scripture

Read the King James Bible offline on Android, iPhone and iPad. Search all 31,102 verses, compare word frequencies by book and follow cross-references. Bookmarks, highlights, notes and reading preferences stay in local storage. Copying a verse writes text to the system clipboard. There are no analytics, accounts or advertising SDKs.

## Android

Install a JDK (17 or 21), Bash, zip and the Android SDK. With ANDROID_HOME set to your SDK directory, run

    sdkmanager "platforms;android-36" "build-tools;36.0.0"
    ./build-android.sh

The script builds build/scripture-unsigned.apk offline from the checked-in sources. Use apksigner with your own key for local installation. Never commit a signing key. A different signing certificate can prevent an in-place update. Save important notes before uninstalling.

## Apple platforms

Open ios/Scripture.xcodeproj in Xcode with shared next to ios. Choose your own development team and bundle ID for a device. For Swift Playground run python3 ipad/package.py and extract the resulting ZIP on your iPad. The reader uses WKWebView and the local clipboard.

## Tests and data

Run python3 tests/reader.py with Python Playwright, Chromium and WebKit installed. The tests use local resources and a simulated clipboard. For source data and regeneration see [Notices](NOTICE.md).

## License

Copyright 2026 romans116 and Scripture contributors. You may redistribute and modify the application code, documentation and original artwork under the GNU General Public License as published by the Free Software Foundation, version 3 or any later version. There is no warranty, including merchantability or fitness for a particular purpose. See [the full license](LICENSE). Data files have separate terms described in [Notices](NOTICE.md). No endorsement by romans116 is implied for modified builds.

For support or private security reports contact romans116-support@proton.me. Please omit personal study data.
