# MiniBrowser - Tauri v2 (EXE + APK)

Browser sederhana: buka YouTube & web apa saja, tab, address bar, Auto Region & Time Zone ikut VPN.

## Fitur Region VPN
- Mode Auto: cek IP publik via ipapi.co tiap 60 detik. Negara, kota, timezone, bahasa, koordinat diambil dari IP VPN aktif.
- Saat buka tab, Rust menyuntikkan script: override Intl.DateTimeFormat timezone, navigator.language/languages, geolocation, dan blokir WebRTC leak.
- Mode Manual: pilih US/SG/JP/ID/UK. Mode Off: pakai setting asli.

Catatan: IP & region negara otomatis ikut VPN. Script ini menyamakan timezone/bahasa/lokasi supaya konsisten dengan IP VPN.

## Cara Build EXE (Windows)
Syarat: Node.js 20+, Rust, Microsoft C++ Build Tools, WebView2.
```
npm install
npm run tauri dev      # coba jalan
npm run tauri build    # hasil EXE di src-tauri/target/release/bundle/
```

## Cara Build APK (Android)
Syarat: Node.js 20+, Rust, Android Studio, JDK 17, NDK.
```
npm install
rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android
npm run tauri android init
npm run tauri android dev    # coba di HP/emulator
npm run tauri android build -- --apk
# hasil APK di src-tauri/gen/android/app/build/outputs/apk/
```

## Cara Paling Gampang: Build di GitHub (tanpa install)
1. Upload folder ini ke repo GitHub baru.
2. Buka tab Actions > Build EXE & APK > Run workflow.
3. Download hasil dari Artifacts: MiniBrowser-EXE dan MiniBrowser-APK.

## Icon
Taruh icon 1024x1024 di src-tauri/icons/icon.png lalu jalankan: npm run tauri icon src-tauri/icons/icon.png
