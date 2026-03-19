const Menu = require('../models/Menu');
const path = require('path');
const fs = require('fs');

const getMenus = async (req, res) => {
  try {
    const { kategori, search, tersedia } = req.query;
    const filter = {};
    if (kategori && kategori !== 'semua') filter.kategori = kategori;
    if (search) filter.nama = { $regex: search, $options: 'i' };
    if (tersedia !== undefined) filter.tersedia = tersedia === 'true';

    const menus = await Menu.find(filter).sort({ kategori: 1, nama: 1 });
    res.json({ success: true, count: menus.length, data: menus });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getMenuById = async (req, res) => {
  try {
    const menu = await Menu.findById(req.params.id);
    if (!menu) return res.status(404).json({ success: false, message: 'Menu tidak ditemukan' });
    res.json({ success: true, data: menu });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const createMenu = async (req, res) => {
  try {
    const { nama, kategori, harga, deskripsi } = req.body;
    const gambar = req.file ? req.file.filename : 'default-food.jpg';

    const menu = await Menu.create({ nama, kategori, harga: Number(harga), deskripsi, gambar });
    res.status(201).json({ success: true, data: menu });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

const updateMenu = async (req, res) => {
  try {
    const menu = await Menu.findById(req.params.id);
    if (!menu) return res.status(404).json({ success: false, message: 'Menu tidak ditemukan' });

    const { nama, kategori, harga, deskripsi, tersedia } = req.body;

    if (req.file) {
      if (menu.gambar !== 'default-food.jpg') {
        const oldPath = path.join(__dirname, '../uploads', menu.gambar);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      menu.gambar = req.file.filename;
    }

    if (nama !== undefined) menu.nama = nama;
    if (kategori !== undefined) menu.kategori = kategori;
    if (harga !== undefined) menu.harga = Number(harga);
    if (deskripsi !== undefined) menu.deskripsi = deskripsi;
    if (tersedia !== undefined) menu.tersedia = tersedia === 'true' || tersedia === true;

    await menu.save();
    res.json({ success: true, data: menu });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

const deleteMenu = async (req, res) => {
  try {
    const menu = await Menu.findById(req.params.id);
    if (!menu) return res.status(404).json({ success: false, message: 'Menu tidak ditemukan' });

    if (menu.gambar !== 'default-food.jpg') {
      const imgPath = path.join(__dirname, '../uploads', menu.gambar);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }

    await menu.deleteOne();
    res.json({ success: true, message: 'Menu berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getMenus, getMenuById, createMenu, updateMenu, deleteMenu };
