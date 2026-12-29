# 🔥 ALBAB FIRE ZONE (v4.0 — Play Store Ready Edition)

**ALBAB FIRE ZONE** adalah game **3D Battle Royale Multiplayer Online** bergaya Free Fire yang dirancang dengan standar kualitas Play Store (PWA Fullscreen Landscape, PBR articulated 3D heroes, 12 senjata taktis, Training Ground, Armory Skin, Misi Harian, dan kontrol sentuhan responsif untuk HP maupun PC).

🔗 **Main Online Langsung:** https://mbangyie.github.io/firezone-br/?v=4

---

## ✨ Fitur Unggulan v4.0

### 1. Visual 3D Realistis & Karakter Artikulasi 2-Sendi
- **Karakter 3D Detail (PBR `MeshStandardMaterial`)**: Rig 2-sendi nyata (`hipsPivot`, `torsoPivot`, `headPivot`, lutut & siku berengsel) dengan animasi lari natural, jongkok, lompat, terjun bebas, buka parasut, recoil, reload, dan tebasan Katana.
- **6 Karakter Hero Unik**: Masing-masing memiliki **Skill Aktif & Pasif** (Albab, Chrono, Alok, Kelly, Hayato, Moco).
- **Pulau 3D Realistis**: ALBAB PEAK Helipad & Menara Radio berkedip, Clock Tower, Factory, ALBAB HARBOR dermaga kayu, bunker karung pasir, 4 menara pengawas, rumput instanced, 6 pulau vulkanik cakrawala, dan laut beranimasi — tetap ringan 60 FPS di HP berkat `InstancedMesh` batching.

### 2. Arsenal 12 Senjata + Armory Skin
- **Assault Rifle**: M4A1, AK-47, SCAR-L, GROZA *(Airdrop)*
- **SMG**: MP40, UMP, P90
- **Shotgun**: M1887, M1014
- **Sniper**: AWM *(Airdrop)*
- **Pistol**: Desert Eagle (DEAGLE)
- **Melee (Slot 3)**: **KATANA** (+15% kecepatan lari + efek tebasan 3D & audio)
- **Armory Weapon Skins**: Kumpulkan Koin dari pertandingan & Misi Harian untuk membuka skin senjata (Tactical, Crimson Blaze, Cyber Gold, Obsidian Elite).

### 3. Mode & Fitur Taktis Kelas Profesional
- **Training Ground**: Area latihan khusus dengan 11 rak senjata, 8 target dummy ber-HP & indikator damage, serta Buggy untuk uji tembak & sensitivitas.
- **Granat Asap (Smoke Grenade)** & **Gloo Wall**: Perlindungan taktis di area terbuka.
- **Quick-Chat Radio Callouts**: Pesan cepat tim (Musuh di depan!, Butuh Medkit!, Kumpul di sini!, dll.) tersinkronisasi online.
- **Misi Harian, Level & XP, Koin, dan Medali MVP**: Progres pemain tersimpan otomatis.
- **Fullscreen PWA + Play Store Ready**: Dilengkapi `manifest.json`, ikon resmi `icon.svg`, getaran haptik (Haptics), dan 4 tab Pengaturan Profesional.

### 4. Perbaikan Kritis Mobile (v4.0)
- **Peta Layar Penuh (`🗺️`)**: Kini selalu menampilkan tombol keluar merah **`✕ TUTUP`** (atas) dan **`✕ TUTUP PETA`** (bawah), serta mendukung tutup via tap luar peta / `M` / `Esc`.
- **Tombol Terjun & Buka Parasut Taktil**: Dock khusus prioritas tinggi (`z-index: 45`) dengan deteksi `touchstart` instan, efek tekan visual, suara klik, dan getaran haptik + tombol **TUKIK CEPAT**.

---

## 🎮 Kontrol
- **HP (Mobile)**: Virtual Joystick kiri, swipe layar kanan untuk membidik, tombol taktil Tembak, Bidik (ADS), Lompat, Jongkok, Gloo Wall, Asap, Medkit, Skill, Katana, Quick-Chat, dan Peta.
- **PC**: `WASD` gerak, Mouse bidik/tembak, Klik Kanan ADS, `Shift` lari, `Spasi` lompat / terjun / parasut, `C` jongkok, `R` reload, `1/2/3` ganti senjata/Katana, `G` Gloo Wall, `Q` Granat, `X` Smoke Grenade, `H` Medkit, `V` Skill, `F` Terjun / Kendaraan, `E` Ambil Loot, `M` Peta.

---

## 🛠️ Teknologi
- **Three.js r160** (self-hosted, zero CDN dependency)
- **MQTT over WSS** dengan auto-failover broker (multiplayer lintas HP & PC)
- **Web Audio API** (sintesis SFX 12 senjata, Katana, asap, BGM lobi, langkah kaki, detak jantung, kendaraan)
- **PWA Manifest & Haptic Feedback** siap dibungkus ke Android TWA / APK untuk Google Play Store.
