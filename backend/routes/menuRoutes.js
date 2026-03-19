const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { getMenus, getMenuById, createMenu, updateMenu, deleteMenu } = require('../controllers/menuController');

router.get('/', getMenus);
router.get('/:id', getMenuById);
router.post('/', upload.single('gambar'), createMenu);
router.put('/:id', upload.single('gambar'), updateMenu);
router.delete('/:id', deleteMenu);

module.exports = router;
