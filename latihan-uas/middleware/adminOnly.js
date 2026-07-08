// Middleware pastikan hanya user dengan role 'admin' yang boleh mengakses.
// Harus dipasang SETELAH authGuard.
function adminOnly(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Akses ditolak, khusus admin' })
  }
  next()
}

module.exports = adminOnly
