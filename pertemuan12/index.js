// index.js -- hanya konfigurasi & mount router
const express = require('express');
const cors = require('cors');
const logger = require('./middleware/logger');

const app = express();

// Urutan middleware penting!
app.use(cors());            // 1. CORS dulu
app.use(express.json());    // 2. Parse JSON body
app.use(logger);            // 3. Logger -- semua route kena logger

// Route sapaan (cek server hidup)
app.get('/', (req, res) => {
  res.json({ message: 'API jalan! Coba /api/products atau /api/users' });
});

// Mount routers ke base path
app.use('/api/products', require('./routes/products'));
app.use('/api/users', require('./routes/users'));

// Error handler -- WAJIB 4 parameter & selalu paling bawah
app.use((err, req, res, next) => {
  console.error(err.stack); // log di server, bukan ke client
  res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
});

app.listen(3000, () => console.log('API jalan di http://localhost:3000'));
