# Form Ceklis BGN – Otomasi

Ekstensi Chrome untuk mengisi Google Form Ceklis BGN dengan cepat. Anda cukup mengisi **Nama**, **Nama SPPG**, dan **Wilayah** satu kali. Data tersimpan otomatis, lalu satu klik mengisikannya ke formulir.

**Versi:** 1.1.0 · **Manifest:** V3 · **Browser:** Google Chrome (dan browser berbasis Chromium seperti Edge atau Brave)

---

## Fitur

- **Edit langsung.** Kolom bisa diketik kapan saja, tanpa mode kunci dan tanpa tombol ubah.
- **Simpan otomatis.** Setiap perubahan langsung tersimpan di Chrome, jadi data masih ada saat popup dibuka lagi.
- **Satu klik isi form.** Tombol **ENTER / ISI FORM** mengisi Nama, Nama SPPG, dan memilih Wilayah.
- **Validasi jelas.** Kolom yang kosong diberi garis merah, kursor pindah ke sana, dan pesan menyebut kolom yang kurang.
- **Tidak mengirim formulir.** Ekstensi hanya mengisi. Anda tetap memeriksa dan menekan **Kirim** sendiri.
- **Ringan.** Popup berukuran 400 px dan tidak perlu di-scroll.

## Cara penggunaan

### Langkah 1. Pasang ekstensi (cukup sekali)

Pilih salah satu cara untuk mendapatkan filenya.

**A. Download ZIP dari GitHub (paling mudah)**
1. Buka <https://github.com/mhaidar10/BGN-automation>.
2. Klik tombol hijau **Code**, lalu pilih **Download ZIP**.
3. Ekstrak file ZIP-nya. Di dalamnya ada folder `form-ceklis-bgn`. Folder inilah yang akan dipasang.

**B. Clone dengan Git**
```bash
git clone https://github.com/mhaidar10/BGN-automation.git
```
Folder ekstensinya ada di `BGN-automation/form-ceklis-bgn`.

**C. Dari file `form-ceklis-bgn.zip`**
Ekstrak ZIP-nya sampai menjadi folder `form-ceklis-bgn`.

Lalu pasang ke Chrome:
1. Buka `chrome://extensions` di Chrome (ketik di address bar, lalu Enter).
2. Aktifkan **Developer mode** di pojok kanan atas.
3. Klik **Load unpacked**.
4. Pilih folder `form-ceklis-bgn`, yaitu folder yang langsung berisi `manifest.json`. Jangan pilih folder di atasnya.
5. Klik ikon puzzle di toolbar Chrome, lalu klik ikon **pin** di samping **Form Ceklis BGN – Otomasi** supaya ikonnya selalu terlihat.

> Jangan hapus atau pindahkan foldernya setelah dipasang, karena Chrome membaca ekstensi langsung dari folder itu.

### Langkah 2. Isi konfigurasi (cukup sekali)

1. Klik ikon ekstensi di toolbar.
2. Ketik **Nama** lengkap Anda.
3. Ketik **Nama SPPG**.
4. Pilih **Wilayah** dari daftar.

Tidak ada tombol simpan. Setiap perubahan tersimpan otomatis, ditandai tulisan **Tersimpan otomatis** di kanan judul "Konfigurasi Data". Kalau semua kolom sudah terisi, badge di pojok kanan atas berubah menjadi **Siap digunakan**.

### Langkah 3. Isi formulir (setiap kali ada form baru)

1. Buka Google Form BGN di tab Chrome, lalu pastikan tab itu yang sedang aktif.
2. Klik ikon ekstensi.
3. Tekan **ENTER / ISI FORM**.
4. Tunggu pesan hijau **Data berhasil diisikan**. Kolom Nama, Nama SPPG, dan pilihan Wilayah di formulir akan terisi.
5. **Periksa kembali** isiannya, lengkapi pertanyaan lain yang belum terisi, lalu tekan **Kirim** sendiri.

Ekstensi hanya mengisi tiga data di atas dan tidak pernah mengirim formulir.

### Langkah 4. Mengganti data

Buka popup, lalu ketik langsung di kolom yang ingin diganti, misalnya saat pindah SPPG atau wilayah. Perubahan tersimpan otomatis dan dipakai pada pengisian berikutnya.

### Tips

| Tips | Keterangan |
|---|---|
| Pakai keyboard | Di kolom **Nama**, tekan `Enter` untuk pindah ke **Nama SPPG**. Di kolom **Nama SPPG**, tekan `Enter` untuk langsung mengisi form kalau data sudah lengkap. |
| Form tidak terisi | Muat ulang (refresh) halaman formulir, lalu tekan **ENTER / ISI FORM** lagi. |
| Update ekstensi | Ganti isi folder dengan versi terbaru, lalu klik ikon **refresh** pada ekstensi di `chrome://extensions`. |
| Memakai di komputer lain | Pasang ulang di komputer tersebut dan isi konfigurasi lagi, karena data hanya tersimpan di Chrome pada komputer masing-masing. |

## Pilihan wilayah

Banten · Jawa Barat · Jawa Tengah · DI Yogyakarta · Papua Barat · Papua Barat Daya

## Struktur file

```
form-ceklis-bgn/
├── manifest.json     Konfigurasi ekstensi (Manifest V3, izin, ikon)
├── popup.html        Tampilan popup
├── popup.css         Gaya popup
├── popup.js          Logika simpan otomatis dan pengisian formulir
├── icons/            Ikon ekstensi (16, 32, 48, 128 px)
└── README.md         Dokumen ini
```

## Cara kerja

1. Data dari popup disimpan di `chrome.storage.local` dengan kunci `bgnConfig`.
2. Saat tombol ditekan, `popup.js` menyuntikkan fungsi `fillBgnForm` ke tab aktif lewat `chrome.scripting.executeScript`.
3. Fungsi itu mengisi kolom teks dengan menyetel nilai dan memicu event `input` serta `change`, supaya Google Form mengenali isiannya. Pilihan wilayah dipilih dengan meng-klik radio button yang cocok.
4. Kolom Nama dan Nama SPPG dicari lewat **XPath**. Kalau XPath tidak cocok, ekstensi mencarinya lewat **judul pertanyaan** (`Nama` dan `Nama SPPG`).

## Privasi dan izin

Ekstensi ini **tidak mengirim data ke server mana pun**. Semua data hanya disimpan di penyimpanan lokal Chrome pada komputer Anda.

| Izin | Kegunaan |
|---|---|
| `storage` | Menyimpan Nama, Nama SPPG, dan Wilayah di Chrome |
| `activeTab` | Mengakses tab yang sedang aktif hanya saat Anda menekan tombol |
| `scripting` | Menjalankan fungsi pengisian form di tab tersebut |

## Kredit

© 2026 Form Ceklis BGN – Otomasi
Dibuat oleh [@mhaidar.10](https://www.instagram.com/mhaidar.10/)