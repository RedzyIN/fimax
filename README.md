
# FIMAX.ID

FIMAX.ID adalah prototype website pemesanan tiket bioskop berbasis web. Aplikasi ini menyediakan pengalaman simulasi pemesanan tiket, mulai dari melihat daftar film, memilih bioskop dan jadwal, hingga melihat bukti pembayaran.

Proyek ini dikembangkan menggunakan HTML, CSS, dan JavaScript dengan menerapkan beberapa konsep struktur data dan algoritma.

## Demo

**Live Demo:** [FIMAX.ID](https://fimaxid.netlify.app/)

**Repository:** https://github.com/RedzyIN/fimax

## Fitur Utama

### 1. Autentikasi Pengguna
- Halaman Sign in dan Sign up.
- Login menggunakan Google jika Google Client ID sudah dikonfigurasi.
- Informasi pengguna tersimpan di browser.

### 2. Beranda
- Menampilkan daftar film yang sedang tayang.
- Menyediakan akses cepat ke halaman bioskop, film, dan makanan.

### 3. Informasi Bioskop
- Menampilkan daftar bioskop di Makassar.
- Menampilkan alamat bioskop.
- Menampilkan film dan jadwal yang tersedia pada setiap bioskop.

### 4. Pengelolaan Film
- Menampilkan daftar film beserta poster, genre, durasi, rating, harga, dan sinopsis.
- Menambahkan film baru.
- Mengedit informasi film.
- Menghapus data film.
- Mengurutkan film berdasarkan judul, rating, dan durasi.

### 5. Makanan dan Minuman
- Menampilkan daftar makanan dan minuman.
- Menambahkan menu baru.
- Mengedit dan menghapus menu.
- Menampilkan kategori, harga, dan stok.
- Mengurutkan menu berdasarkan nama dan harga.

### 6. Pemesanan Tiket
- Melihat detail film.
- Memilih jadwal tayang.
- Menentukan jumlah tiket.
- Memilih metode pembayaran.
- Menampilkan QR pembayaran.
- Menghasilkan bukti pembayaran yang dapat dicetak.
- Menyimpan jadwal tiket pada halaman Jadwal Saya.

### 7. Informasi Akun
- Menampilkan informasi pengguna.
- Menampilkan riwayat aktivitas.
- Menampilkan antrean pembayaran.
- Menyediakan fitur logout.

## Teknologi

- HTML5
- CSS3
- JavaScript
- Browser Local Storage
- Google Identity Services (opsional)
- QR Code API

## Struktur Data dan Algoritma

Proyek ini menerapkan beberapa struktur data dan algoritma sebagai bagian dari pembelajaran:

| Struktur Data / Algoritma | Penerapan |
|---|---|
| Dynamic Array | Mengelola data film dan makanan |
| Linked List | Menyusun daftar bioskop |
| Stack | Menyimpan riwayat aktivitas pengguna |
| Queue | Mengelola antrean pembayaran |
| Binary Search Tree | Mendukung pencarian judul film |
| Bubble Sort | Mengurutkan data film dan makanan |
| Linear Search | Mencari data berdasarkan kata kunci |

## Struktur Proyek

```text
fimax/
├── index.html
├── README.md
└── assets/
    ├── css/
    │   └── style.css
    ├── js/
    │   ├── app.js
    │   ├── config.js
    │   ├── data-structures.js
    │   └── data.js
    └── img/
```

## Penyimpanan Data

FIMAX.ID menggunakan `localStorage` browser untuk menyimpan data film, makanan, informasi pengguna, dan jadwal tiket.

Artinya, data tersimpan pada browser dan perangkat yang digunakan. Data tersebut tidak menggunakan database terpusat.

## Catatan

FIMAX.ID merupakan prototype aplikasi pemesanan tiket bioskop untuk demonstrasi fitur dan penerapan struktur data.

Proses pembayaran masih berupa simulasi. QR Code yang ditampilkan berisi informasi transaksi dan belum terhubung dengan payment gateway atau sistem pembayaran sungguhan.

Login Google memerlukan Google Client ID yang dikonfigurasi oleh pemilik proyek.
