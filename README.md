# FIMAX.ID - Website Pemesanan Tiket Bioskop

Proyek ini dibuat sesuai UI/UX pada gambar:
- Landing page FIMAX.ID
- Sign in / Sign up
- Beranda dengan film now playing
- Halaman bioskop dan jadwal
- Halaman film
- Halaman makanan
- Halaman akun
- Modal detail film dan pembayaran

## Struktur Folder

```text
fimaxid_web_app/
├── index.html
├── README.md
└── assets/
    ├── css/
    │   └── style.css
    ├── js/
    │   ├── data-structures.js
    │   ├── data.js
    │   └── app.js
    ├── img/
    └── data/
```

## Ketentuan Tugas yang Dipenuhi

### Bahasa Program
- HTML
- CSS
- JavaScript

### Fitur Minimal Program
- Tambah data film dan makanan
- Hapus data film dan makanan
- Edit data film dan makanan
- Tampilkan data film, bioskop, makanan, akun
- Searching data melalui kolom pencarian navbar
- Sorting data film dan makanan

### Struktur Data yang Digunakan
- Array: menyimpan data film dan makanan
- Linked List: menyusun daftar bioskop
- Stack: menyimpan riwayat aktivitas terakhir
- Queue: menyimpan antrean pembayaran
- Tree / Binary Search Tree: pencarian judul film
- Sorting Algorithm: bubble sort
- Searching Algorithm: linear search dan BST search

## Cara Menjalankan

1. Ekstrak folder.
2. Buka file `index.html` di browser.
3. Klik Sign up atau Sign in.
4. Masuk ke halaman aplikasi dan coba semua fitur.

Data edit/tambah/hapus akan tersimpan di `localStorage` browser.


## Tambahan Fitur Versi Baru

Fitur tambahan sudah ditambahkan tanpa menghapus fitur lama:

- Login Google asli menggunakan Google Identity Services.
- Pembayaran QR.
- Bukti pembayaran yang bisa dicetak.
- Jadwal film pengguna otomatis setelah pembayaran sukses.
- Cover poster film asli pada kartu film.
- Film tambahan baru:
  - Gangster Merah
  - Pilihan Rasa
  - Acha 4 Chapter
  - Ayah, Kemana Ini?
- Poster Acha 4 Chapter ditampilkan pada banner beranda.

## Cara Mengaktifkan Login Google Asli

Karena Client ID Google harus dibuat oleh pemilik project, isi dulu file:

```text
assets/js/config.js
```

Ganti:

```js
GOOGLE_CLIENT_ID: "YOUR_GOOGLE_CLIENT_ID_HERE"
```

dengan Client ID Google asli dari Google Cloud Console.

Setelah itu jalankan project melalui server lokal, misalnya:

```bash
python -m http.server 8000
```

Lalu buka:

```text
http://localhost:8000/fimaxid_web_app/
```

Catatan: Login Google asli biasanya tidak berjalan jika file dibuka langsung dengan `file:///`.


## Kenapa poster belum muncul di browser lama?

Kalau kamu sudah pernah membuka versi sebelumnya, browser menyimpan data film lama di `localStorage`.
Versi ini sudah diberi auto-upgrade agar poster dan film baru tetap masuk.

Kalau masih belum berubah, lakukan hard refresh:

```text
Ctrl + F5
```

Atau hapus data lama lewat Console browser:

```js
localStorage.removeItem("fimax_movies");
location.reload();
```


## Fix poster ACHA

Banner beranda memakai file:

```text
assets/img/acha-4-banner.png
```

Poster ini sudah diganti dengan poster ACHA horizontal yang benar.
Jika browser masih menampilkan poster lama, tekan `Ctrl + F5`.
