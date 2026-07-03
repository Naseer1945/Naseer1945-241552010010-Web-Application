const jwt = require('jsonwebtoken');

// authGuard: pastikan request membawa JWT token yang valid.
module.exports = (req, res, next) => {
    const auth = req.headers.authorization;

    // Header harus berformat: Authorization: Bearer <token>
    if (!auth || !auth.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Akses ditolak. Login terlebih dahulu.' });
    }

    const token = auth.slice(7); // buang "Bearer "

    try {
        // Verifikasi & decode token, simpan payload ke req.user
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next(); // token valid -> lanjut ke route handler
    } catch {
        return res.status(401).json({ error: 'Token tidak valid atau sudah expired.' });
    }
};
