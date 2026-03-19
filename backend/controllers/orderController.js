const Order = require('../models/Order');
const Menu = require('../models/Menu');

const createOrder = async (req, res) => {
  try {
    const { namaPemesan, telepon, alamat, catatan, items, metodePembayaran } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Keranjang pesanan kosong' });
    }

    let totalHarga = 0;
    const validatedItems = [];

    for (const item of items) {
      const menu = await Menu.findById(item.menuId);
      if (!menu) {
        return res.status(404).json({ success: false, message: `Menu "${item.nama}" tidak ditemukan` });
      }
      if (!menu.tersedia) {
        return res.status(400).json({ success: false, message: `Menu "${menu.nama}" sedang tidak tersedia` });
      }
      const subtotal = menu.harga * item.jumlah;
      totalHarga += subtotal;
      validatedItems.push({ menuId: menu._id, nama: menu.nama, harga: menu.harga, jumlah: item.jumlah, subtotal });
    }

    const order = await Order.create({
      namaPemesan, telepon, alamat, catatan, items: validatedItems, totalHarga, metodePembayaran,
    });

    res.status(201).json({ success: true, data: order });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

const getOrders = async (req, res) => {
  try {
    const { status, statusPembayaran } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (statusPembayaran) filter.statusPembayaran = statusPembayaran;

    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, data: orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });
    res.json({ success: true, data: order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true });
    if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });
    res.json({ success: true, data: order });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

module.exports = { createOrder, getOrders, getOrderById, updateOrderStatus };
