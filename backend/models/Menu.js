const mongoose = require('mongoose');

const menuSchema = new mongoose.Schema(
  {
    nama: {
      type: String,
      required: [true, 'Nama menu wajib diisi'],
      trim: true,
    },
    kategori: {
      type: String,
      required: [true, 'Kategori wajib diisi'],
      enum: ['makanan', 'minuman'],
    },
    harga: {
      type: Number,
      required: [true, 'Harga wajib diisi'],
      min: [0, 'Harga tidak boleh negatif'],
    },
    deskripsi: {
      type: String,
      required: [true, 'Deskripsi wajib diisi'],
    },
    gambar: {
      type: String,
      default: 'default-food.jpg',
    },
    tersedia: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Menu', menuSchema);
