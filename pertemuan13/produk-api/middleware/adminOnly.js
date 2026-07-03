// adminOnly: dipasang SETELAH authGuard.
// Hanya user dengan role "admin" yang boleh lanjut.
module.exports = (req, res, next) => {
    if (req.user?.role !== 'admin') {
        return res.status(403).json({ error: 'Hanya admin yang bisa akses.' });
    }
    next();
};
