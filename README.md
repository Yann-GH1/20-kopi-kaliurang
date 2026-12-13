# 20 Kopi Kaliurang — Web Pemesanan Digital & Integrasi WhatsApp

Website simulasi sistem pemesanan mandiri (self-order) untuk UMKM kedai kopi lokal (**20 Kopi Kaliurang**, Sleman, Yogyakarta). Proyek ini dirancang untuk mempercepat proses pemesanan pelanggan tanpa harus mengantre di kasir sekaligus meminimalkan kesalahan pencatatan pesanan manual.

## Fitur Utama
- **Katalog Menu Dinamis (`JSON` + `Fetch API`):** Memuat 45 variasi menu (*Coffee, Coffee Milk, Non Coffee, Soda, Tea, dan Pastry*) dari file `menu.json` terpisah agar mudah dikelola.
- **Filter Kategori Instan:** Menyaring daftar menu secara langsung berdasarkan kategori pilihan tanpa memuat ulang halaman.
- **Sinkronisasi Keranjang Dua Arah:** Tombol pengatur jumlah (`-` / `+`) yang saling terhubung antara kartu menu utama dan panel keranjang melayang (*sticky cart*).
- **Catatan Khusus Per Item & Kalkulator Otomatis:** Pelanggan dapat menambahkan catatan spesifik pada setiap menu (seperti tingkat gula atau es) dan melihat perhitungan subtotal secara otomatis.
- **Checkout Langsung ke WhatsApp:** Mengonversi seluruh isi keranjang, catatan per item, nama pemesan, dan nomor meja menjadi format pesan terstruktur yang siap dikirim ke WhatsApp kasir dalam satu klik.

## Teknologi yang Digunakan
- **HTML5** (Struktur Semantik)
- **CSS3** (CSS Grid, Flexbox, Sticky Layout, & Desain Responsif)
- **JavaScript (ES6+)** (DOM Manipulation, Fetch API, Event Handling)
- **JSON** (Penyimpanan Data Menu Terstruktur)

## Struktur Folder

```text
├── index.html       # Kerangka utama halaman web
├── menu.json        # Data 45 daftar menu & harga
├── css/
│   └── style.css    # Pengaturan tampilan & tata letak responsif
└── js/
    └── script.js    # Logika filter, sinkronisasi keranjang, & integrasi WhatsApp
```


## Cara Menjalankan di Lokal
1. *Clone* atau unduh repository ini ke komputer Anda.
2. Buka folder proyek menggunakan **Visual Studio Code**.
3. Jalankan menggunakan ekstensi **Live Server** (klik kanan pada `index.html` lalu pilih **Open with Live Server**) agar pemanggilan data `menu.json` berjalan normal.
