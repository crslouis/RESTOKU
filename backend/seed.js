const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Menu = require('./models/Menu');

const menuData = [
  // ==================== MAKANAN ====================
  {
    nama: 'Ayam Bakar Padang',
    kategori: 'makanan',
    harga: 38000,
    deskripsi: 'Ayam kampung segar dibakar dengan bumbu rempah khas Padang yang kaya, dilumuri kecap manis. Disajikan dengan nasi putih, lalapan, dan sambal hijau khas Padang.',
    gambar: 'ayam-bakar.jpg',
    tersedia: true,
  },
  {
    nama: 'Ayam Goreng Renyah',
    kategori: 'makanan',
    harga: 33000,
    deskripsi: 'Ayam goreng dengan kulit super renyah menggunakan tepung bumbu rahasia. Digoreng garing hingga kecokelatan sempurna. Cocok disantap dengan nasi hangat dan sambal.',
    gambar: 'ayam-goreng.jpg',
    tersedia: true,
  },
  {
    nama: 'Ayam Sayur Nangka',
    kategori: 'makanan',
    harga: 32000,
    deskripsi: 'Potongan ayam kampung dimasak dengan nangka muda dalam kuah santan gurih berbumbu kuning. Lembut, gurih, dan kaya rempah. Sajian rumahan yang bikin rindu kampung halaman.',
    gambar: 'ayam-sayur.jpg',
    tersedia: true,
  },
  {
    nama: 'Ayam Lada Hitam',
    kategori: 'makanan',
    harga: 40000,
    deskripsi: 'Potongan ayam fillet ditumis dengan lada hitam kasar, bawang bombay, paprika merah dan hijau dalam saus tiram. Pedas, gurih, dan sangat menggugah selera.',
    gambar: 'ayam-lada-hitam.jpg',
    tersedia: true,
  },
  {
    nama: 'Ayam Balado',
    kategori: 'makanan',
    harga: 36000,
    deskripsi: 'Ayam goreng krispi dilumuri sambal balado merah yang pedas, asam, dan gurih. Perpaduan sempurna antara tekstur renyah ayam dan sambal balado khas Minang yang menggoda.',
    gambar: 'ayam-balado.jpg',
    tersedia: true,
  },
  {
    nama: 'Ayam Bumbu Kuning',
    kategori: 'makanan',
    harga: 34000,
    deskripsi: 'Ayam dimasak dalam bumbu kuning kunyit dengan rempah-rempah pilihan: jahe, lengkuas, dan serai. Kuah santan yang gurih dengan aroma harum rempah khas nusantara.',
    gambar: 'ayam-bumbu.jpg',
    tersedia: true,
  },
  {
    nama: 'Ayam Penyet Krispi',
    kategori: 'makanan',
    harga: 35000,
    deskripsi: 'Ayam goreng empuk kemudian di-penyet (dipukul) dan disiram sambal penyet yang pedas segar. Dilengkapi tahu, tempe goreng, dan lalapan mentimun serta tomat segar.',
    gambar: 'ayam-karaage.jpg',
    tersedia: true,
  },
  {
    nama: 'Telor Dadar Padang',
    kategori: 'makanan',
    harga: 15000,
    deskripsi: 'Telur dadar tebal yang digoreng bersama bawang merah, cabai hijau, dan daun bawang. Renyah di luar, lembut di dalam. Lauk simpel yang selalu pas menemani nasi putih.',
    gambar: 'telor-dadar.jpg',
    tersedia: true,
  },
  {
    nama: 'Telor Balado',
    kategori: 'makanan',
    harga: 18000,
    deskripsi: 'Telur rebus goreng yang dilumuri sambal balado cabai merah pedas segar. Perpaduan sempurna antara gurihnya telur dan pedasnya sambal balado khas Minangkabau.',
    gambar: 'telor-balado.jpg',
    tersedia: true,
  },
  {
    nama: 'Ikan Goreng Krispi',
    kategori: 'makanan',
    harga: 42000,
    deskripsi: 'Ikan segar pilihan (gurame atau nila) digoreng dengan bumbu bawang putih dan kunyit hingga kulitnya super krispi. Disajikan dengan sambal terasi dan lalapan segar.',
    gambar: 'ikan-goreng.jpg',
    tersedia: true,
  },
  {
    nama: 'Rendang Sapi',
    kategori: 'makanan',
    harga: 55000,
    deskripsi: 'Rendang sapi khas Minangkabau, dimasak selama berjam-jam dengan santan dan lebih dari 20 rempah pilihan. Daging empuk berwarna cokelat gelap dengan bumbu yang meresap sempurna.',
    gambar: 'rendang-sapi.jpg',
    tersedia: true,
  },
  {
    nama: 'Nasi Goreng Spesial',
    kategori: 'makanan',
    harga: 30000,
    deskripsi: 'Nasi goreng wangi bumbu kecap dengan campuran ayam suwir, udang, telur mata sapi, dan sayuran segar. Disajikan dengan kerupuk, acar, dan emping renyah.',
    gambar: 'nasi-goreng.jpg',
    tersedia: true,
  },

  // ==================== MINUMAN (JUS) ====================
  {
    nama: 'Jus Alpukat Susu',
    kategori: 'minuman',
    harga: 22000,
    deskripsi: 'Alpukat matang pilihan diblender dengan susu kental manis dan sedikit madu. Kental, creamy, dan segar. Tambahan biji selasih membuat tampilan semakin cantik dan menarik.',
    gambar: 'jus-alpukat.jpg',
    tersedia: true,
  },
  {
    nama: 'Jus Mangga Manis',
    kategori: 'minuman',
    harga: 18000,
    deskripsi: 'Mangga harum manis segar diblender murni tanpa pengawet. Rasakan kesegaran mangga pilihan yang manis alami, cocok untuk menemani makanan pedas di siang yang panas.',
    gambar: 'jus-mangga.jpg',
    tersedia: true,
  },
  {
    nama: 'Jus Jeruk Peras Segar',
    kategori: 'minuman',
    harga: 15000,
    deskripsi: 'Jeruk manis segar diperas langsung di hadapan Anda. Kaya vitamin C, segar, dan menyehatkan. Pilihan terbaik untuk menemani santap siang Anda bersama keluarga.',
    gambar: 'jus-jeruk.jpg',
    tersedia: true,
  },
  {
    nama: 'Jus Strawberry',
    kategori: 'minuman',
    harga: 20000,
    deskripsi: 'Strawberry segar diblender dengan susu dan sedikit gula. Warna merah cantik dengan rasa manis asam yang menyegarkan. Ditaburi potongan strawberry segar di atasnya.',
    gambar: 'jus-strawberry.jpg',
    tersedia: true,
  },
  {
    nama: 'Jus Nanas Segar',
    kategori: 'minuman',
    harga: 16000,
    deskripsi: 'Nanas muda segar diblender dengan sedikit gula dan air jeruk nipis. Manis asam yang menyegarkan dan kaya manfaat untuk pencernaan. Cocok diminum setelah makan.',
    gambar: 'jus-nanas.jpg',
    tersedia: true,
  },
  {
    nama: 'Jus Jambu Biji Merah',
    kategori: 'minuman',
    harga: 17000,
    deskripsi: 'Jambu biji merah pilihan kaya vitamin C, diblender halus dan disaring sehingga teksturnya lembut. Warna merah muda cantik dengan rasa manis yang khas dan menyehatkan.',
    gambar: 'jus-jambu.jpg',
    tersedia: true,
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Terhubung ke MongoDB');

    await Menu.deleteMany({});
    console.log('🗑️  Data lama dihapus');

    await Menu.insertMany(menuData);
    console.log(`🌱 ${menuData.length} menu berhasil ditambahkan:`);
    console.log(`   📍 ${menuData.filter(m => m.kategori === 'makanan').length} menu makanan`);
    console.log(`   🥤 ${menuData.filter(m => m.kategori === 'minuman').length} menu minuman`);

    await mongoose.disconnect();
    console.log('✅ Selesai! Database siap digunakan.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
};

seed();
