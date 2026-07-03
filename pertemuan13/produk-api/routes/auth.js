const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../db');

// POST /api/auth/register -> daftar user baru
router.post('/register', async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // 1. Validasi input
        if (!email || !password) {
            return res.status(400).json({ error: 'Email dan password wajib diisi' });
        }
        if (password.length < 8) {
            return res.status(400).json({ error: 'Password minimal 8 karakter' });
        }

        // 2. Cek duplikat email
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
            return res.status(400).json({ error: 'Email sudah terdaftar' });
        }

        // 3. Hash password (cost factor 10)
        const hash = await bcrypt.hash(password, 10);

        // 4. Simpan ke database (select supaya password tidak ikut terkirim)
        const user = await prisma.user.create({
            data: { email, password: hash },
            select: { id: true, email: true, role: true },
        });

        // 5. Balas 201 Created (tanpa password)
        res.status(201).json({ message: 'Registrasi berhasil', user });
    } catch (e) {
        next(e);
    }
});

// POST /api/auth/login -> login & dapatkan JWT token
router.post('/login', async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Wajib isi' });
        }

        // 1. Cari user berdasarkan email
        const user = await prisma.user.findUnique({ where: { email } });

        // 2. Verifikasi password.
        //    Pesan error sengaja SAMA untuk email/password salah (keamanan).
        const ok = user && (await bcrypt.compare(password, user.password));
        if (!ok) {
            return res.status(401).json({ error: 'Email atau password salah' });
        }

        // 3. Buat JWT token
        const token = jwt.sign(
            { userId: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        // 4. Kirim token + data user (tanpa password)
        res.json({
            token,
            user: { id: user.id, email: user.email, role: user.role },
        });
    } catch (e) {
        next(e);
    }
});

module.exports = router;
