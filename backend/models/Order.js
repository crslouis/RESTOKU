const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  menuId: { type: mongoose.Schema.Types.ObjectId, ref: 'Menu' },
  nama: { type: String, required: true },
  harga: { type: Number, required: true },
  jumlah: { type: Number, required: true, min: 1 },
  subtotal: { type: Number, required: true },
});

const orderSchema = new mongoose.Schema(
  {
    namaPemesan: { type: String, required: [true, 'Nama pemesan wajib diisi'] },
    telepon: { type: String, required: [true, 'Nomor telepon wajib diisi'] },
    alamat: { type: String, required: [true, 'Alamat wajib diisi'] },
    catatan: { type: String, default: '' },
    items: { type: [orderItemSchema], required: true },
    totalHarga: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'processing', 'completed', 'cancelled'],
      default: 'pending',
    },
    metodePembayaran: {
      type: String,
      enum: ['cash', 'transfer', 'ewallet'],
      required: [true, 'Metode pembayaran wajib dipilih'],
    },
    statusPembayaran: {
      type: String,
      enum: ['unpaid', 'paid'],
      default: 'unpaid',
    },
    nomorPembayaran: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
