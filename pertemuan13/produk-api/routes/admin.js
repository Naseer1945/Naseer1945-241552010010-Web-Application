const express = require('express');
const router = express.Router();
const prisma = require('../db');

// Semua route di sini sudah dilindungi authGuard + adminOnly (lihat index.js),
// jadi hanya user dengan role "admin" yang bisa masuk.

// GET /api/admin/users -> daftar semua user (tanpa password)
router.get('/users', async (req, res, next) => {
    try {
        const users = await prisma.user.findMany({
            select: { id: true, email: true, role: true, createdAt: true },
            orderBy: { createdAt: 'desc' },
        });
        res.json(users);
    } catch (e) {
        next(e);
    }
});

// GET /api/admin/stats -> statistik produk & user
router.get('/stats', async (req, res, next) => {
    try {
        const [totalProduk, totalUser, harga] = await Promise.all([
            prisma.product.count(),
            prisma.user.count(),
            prisma.product.aggregate({
                _avg: { harga: true },
                _min: { harga: true },
                _max: { harga: true },
            }),
        ]);
        res.json({ totalProduk, totalUser, harga });
    } catch (e) {
        next(e);
    }
});

module.exports = router;
