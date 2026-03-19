const Order = require('../models/Order');

const processPayment = async (req, res) => {
  try {
    const { orderId, jumlahBayar } = req.body;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });
    if (order.statusPembayaran === 'paid') {
      return res.status(400).json({ success: false, message: 'Pesanan sudah dibayar sebelumnya' });
    }

    const bayar = Number(jumlahBayar);
    if (isNaN(bayar) || bayar < order.totalHarga) {
      return res.status(400).json({ success: false, message: `Jumlah pembayaran kurang. Total: Rp${order.totalHarga.toLocaleString('id-ID')}` });
    }

    order.statusPembayaran = 'paid';
    order.status = 'confirmed';
    order.nomorPembayaran = `PAY-${Date.now()}`;
    await order.save();

    res.json({
      success: true,
      message: 'Pembayaran berhasil diproses!',
      data: {
        nomorPembayaran: order.nomorPembayaran,
        orderId: order._id,
        totalHarga: order.totalHarga,
        jumlahBayar: bayar,
        kembalian: bayar - order.totalHarga,
        metodePembayaran: order.metodePembayaran,
        status: order.status,
        statusPembayaran: order.statusPembayaran,
      },
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

const getPaymentStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });

    res.json({
      success: true,
      data: {
        orderId: order._id,
        namaPemesan: order.namaPemesan,
        totalHarga: order.totalHarga,
        metodePembayaran: order.metodePembayaran,
        statusPembayaran: order.statusPembayaran,
        status: order.status,
        nomorPembayaran: order.nomorPembayaran,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { processPayment, getPaymentStatus };
