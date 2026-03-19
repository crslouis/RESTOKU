const adminLogin = async (req, res) => {
  try {
    const { password } = req.body;
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

    if (password !== adminPassword) {
      return res.status(401).json({ success: false, message: 'Password salah' });
    }

    // Simple token: base64 encode with timestamp (demo only, bukan production auth)
    const token = Buffer.from(`admin:${Date.now()}`).toString('base64');
    res.json({ success: true, token, message: 'Login berhasil' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const verifyAdmin = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Akses ditolak. Token diperlukan.' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    if (!decoded.startsWith('admin:')) throw new Error('Invalid token');
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Token tidak valid' });
  }
};

module.exports = { adminLogin, verifyAdmin };
