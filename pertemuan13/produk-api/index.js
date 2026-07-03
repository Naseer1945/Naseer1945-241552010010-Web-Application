require('dotenv').config();

const express = require('express');
const authGuard = require('./middleware/authGuard');
const adminOnly = require('./middleware/adminOnly');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware supaya Express bisa membaca request berformat JSON
app.use(express.json());

// Test route dasar
app.get('/', (req, res) => {
    res.send('API Produk Terhubung Berhasil!');
});

// Route publik: register & login (tidak perlu token)
app.use('/api/auth', require('./routes/auth'));

// Route terproteksi: hanya bisa diakses jika membawa JWT valid
app.use('/api/products', authGuard, require('./routes/products'));

// Route khusus admin: wajib login (authGuard) DAN role admin (adminOnly)
app.use('/api/admin', authGuard, adminOnly, require('./routes/admin'));

// Global error handler (PALING BAWAH)
app.use((err, req, res, next) => {
    console.error(err.message);
    res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

app.listen(PORT, () => {
    console.log(`Server jalan di port ${PORT}`);
});
