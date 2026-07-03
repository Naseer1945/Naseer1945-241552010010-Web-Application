const express = require('express');
const router = express.Router();
const prisma = require('../db');

// 1. GET /api/products -> ambil semua produk (terbaru dulu)
router.get('/', async (req, res, next) => {
    try {
        const products = await prisma.product.findMany({
            orderBy: { createdAt: 'desc' },
        });
        res.json(products);
    } catch (e) {
        next(e);
    }
});

// 2. GET /api/products/:id -> ambil satu produk berdasarkan id
router.get('/:id', async (req, res, next) => {
    try {
        const product = await prisma.product.findUnique({
            where: { id: +req.params.id },
        });

        if (!product) {
            return res.status(404).json({ error: 'Produk tidak ditemukan' });
        }

        res.json(product);
    } catch (e) {
        next(e);
    }
});

// 3. POST /api/products -> tambah produk baru
router.post('/', async (req, res, next) => {
    try {
        const { nama, harga, stok } = req.body;

        // Validasi: nama & harga wajib diisi
        if (!nama || harga === undefined) {
            return res.status(400).json({ error: 'Nama dan harga wajib diisi' });
        }

        const product = await prisma.product.create({
            data: {
                nama,
                harga: +harga,
                stok: stok !== undefined ? +stok : 0,
                // route ini dilindungi authGuard, jadi req.user selalu ada
                userId: req.user?.userId,
            },
        });

        res.status(201).json(product);
    } catch (e) {
        next(e);
    }
});

// 4. PUT /api/products/:id -> update produk
router.put('/:id', async (req, res, next) => {
    try {
        const { nama, harga, stok } = req.body;

        const product = await prisma.product.update({
            where: { id: +req.params.id },
            data: {
                nama,
                harga: harga !== undefined ? +harga : undefined,
                stok: stok !== undefined ? +stok : undefined,
            },
        });

        res.json(product);
    } catch (e) {
        if (e.code === 'P2025') {
            return res.status(404).json({ error: 'Produk tidak ditemukan' });
        }
        next(e);
    }
});

// 5. DELETE /api/products/:id -> hapus produk
router.delete('/:id', async (req, res, next) => {
    try {
        await prisma.product.delete({
            where: { id: +req.params.id },
        });
        res.status(204).send();
    } catch (e) {
        if (e.code === 'P2025') {
            return res.status(404).json({ error: 'Produk tidak ditemukan' });
        }
        next(e);
    }
});

module.exports = router;
