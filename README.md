# 🍽️ RestoKu - Sistem Pemesanan Restoran

Website fullstack untuk pemesanan makanan restoran dengan fitur lengkap.

## 🛠️ Teknologi

| Layer | Teknologi |
|-------|-----------|
| Frontend | HTML5, CSS3, JavaScript (Vanilla), Bootstrap 5 |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Upload | Multer (gambar menu) |

## 📁 Struktur Folder

```
resto/
├── backend/
│   ├── config/
│   │   └── db.js               # Koneksi MongoDB
│   ├── controllers/
│   │   ├── adminController.js  # Auth admin
│   │   ├── menuController.js   # CRUD menu
│   │   ├── orderController.js  # Manajemen pesanan
│   │   └── paymentController.js# Proses pembayaran
│   ├── middleware/
│   │   └── upload.js           # Upload gambar (Multer)
│   ├── models/
│   │   ├── Menu.js             # Schema menu
│   │   └── Order.js            # Schema pesanan
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── menuRoutes.js
│   │   ├── orderRoutes.js
│   │   └── paymentRoutes.js
│   ├── uploads/                # Gambar menu tersimpan di sini
│   ├── .env                    # Konfigurasi environment
│   ├── package.json
│   ├── seed.js                 # Script isi data awal
│   └── server.js               # Entry point backend
│
├── frontend/
│   ├── css/
│   │   └── style.css           # Styling kustom
│   ├── js/
│   │   ├── main.js             # Utility: cart, API, toast
│   │   ├── home.js             # Logika halaman beranda
│   │   ├── menu.js             # Logika halaman menu
│   │   ├── checkout.js         # Logika checkout & pembayaran
│   │   └── admin.js            # Logika dashboard admin
│   ├── images/                 # Aset gambar statis
│   ├── index.html              # Halaman beranda
│   ├── menu.html               # Halaman menu
│   ├── checkout.html           # Halaman checkout
│   └── admin.html              # Halaman admin
│
└── README.md
```

## ⚙️ Cara Instalasi & Menjalankan

### Prasyarat
- [Node.js](https://nodejs.org/) versi 16+
- [MongoDB](https://www.mongodb.com/try/download/community) (lokal atau Atlas)

### 1️⃣ Setup Backend

```bash
# Masuk ke folder backend
cd backend

# Install dependensi
npm install

# (Opsional) Isi data menu awal
npm run seed

# Jalankan server (mode development)
npm run dev

# atau mode production
npm start
```

Server akan berjalan di: `http://localhost:5000`

### 2️⃣ Konfigurasi Environment

Edit file `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/restodb
ADMIN_PASSWORD=admin123
```

Jika menggunakan MongoDB Atlas:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/restodb
```

### 3️⃣ Jalankan Frontend

Buka file `frontend/index.html` langsung di browser, atau gunakan ekstensi **Live Server** di VS Code.

> ⚠️ **Pastikan backend sudah berjalan** sebelum membuka frontend.

---

## 🌐 REST API Endpoints

### Menu
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/menu` | Ambil semua menu |
| GET | `/api/menu?kategori=makanan` | Filter by kategori |
| GET | `/api/menu?search=nasi` | Cari menu |
| GET | `/api/menu/:id` | Ambil detail menu |
| POST | `/api/menu` | Tambah menu (multipart/form-data) |
| PUT | `/api/menu/:id` | Update menu |
| DELETE | `/api/menu/:id` | Hapus menu |

### Pesanan
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| POST | `/api/orders` | Buat pesanan baru |
| GET | `/api/orders` | Ambil semua pesanan |
| GET | `/api/orders/:id` | Detail pesanan |
| PUT | `/api/orders/:id/status` | Update status pesanan |

### Pembayaran
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| POST | `/api/payments` | Proses pembayaran |
| GET | `/api/payments/:orderId` | Status pembayaran |

### Admin
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| POST | `/api/admin/login` | Login admin |

---

## ✨ Fitur Utama

### Pelanggan
- 🏠 **Halaman Beranda** - Hero section, menu unggulan, promo, testimoni
- 🍽️ **Halaman Menu** - Filter kategori, pencarian, tampilan grid/list, detail menu
- 🛒 **Keranjang Belanja** - Tambah/hapus item, ubah jumlah, persistensi via localStorage
- 📋 **Checkout** - Form data pemesan, pilih metode pembayaran (Tunai/Transfer/E-Wallet)
- 💳 **Pembayaran** - Kalkulasi kembalian (tunai), konfirmasi pembayaran
- ✅ **Bukti Pembayaran** - Nomor pembayaran unik setelah transaksi berhasil

### Admin
- 🔐 **Login Admin** - Password protected
- 📊 **Dashboard** - Statistik menu, pesanan, pendapatan
- ➕ **Tambah Menu** - Form dengan upload gambar, preview
- ✏️ **Edit Menu** - Update semua field termasuk gambar
- 🗑️ **Hapus Menu** - Konfirmasi sebelum hapus
- 📦 **Kelola Pesanan** - Lihat semua pesanan, update status, detail lengkap
- 🔄 **Toggle Ketersediaan** - Aktif/nonaktifkan menu dengan switch

---

## 🔑 Akses Admin

- URL: `frontend/admin.html`
- Password default: `admin123`
- Ubah password di file `backend/.env`

---

## 📦 Data Menu (Contoh Seed)

Jalankan `npm run seed` untuk mengisi database dengan data awal:
- **7 Menu Makanan**: Nasi Goreng, Mie Goreng, Ayam Bakar, Soto Ayam, Gado-Gado, Rendang Sapi, Ikan Bakar
- **6 Menu Minuman**: Es Teh, Jus Alpukat, Es Jeruk, Kopi Hitam, Es Kelapa Muda, Milkshake Coklat
