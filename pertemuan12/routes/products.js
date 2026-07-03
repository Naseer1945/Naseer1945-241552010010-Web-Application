// routes/products.js -- semua route /api/products
const router = require('express').Router();
const validate = require('../middleware/validateProduct');

// Data lokal di router ini
let products = require('../data/seed');
let nextId = products.length + 1;

// GET /api/products -- list + search + filter + sort
router.get('/', (req, res) => {
  let result = [...products];

  // Filter by kategori
  if (req.query.kategori)
    result = result.filter(p => p.kategori === req.query.kategori);

  // Search by nama (case-insensitive)
  if (req.query.search)
    result = result.filter(p =>
      p.nama.toLowerCase().includes(req.query.search.toLowerCase()));

  // Filter harga minimum
  if (req.query.minHarga)
    result = result.filter(p => p.harga >= +req.query.minHarga);

  // Filter harga maksimum
  if (req.query.maxHarga)
    result = result.filter(p => p.harga <= +req.query.maxHarga);

  // Sort
  if (req.query.sort === 'harga')
    result.sort((a, b) => a.harga - b.harga);
  else if (req.query.sort === 'nama')
    result.sort((a, b) => a.nama.localeCompare(b.nama));

  res.json({ total: result.length, data: result });
});

// GET /api/products/:id -- satu produk
router.get('/:id', (req, res) => {
  const p = products.find(p => p.id == req.params.id);
  if (!p) return res.status(404).json({ error: 'Produk tidak ditemukan' });
  res.json(p);
});

// POST /api/products -- buat produk baru (pakai validasi)
router.post('/', validate, (req, res) => {
  const p = { id: nextId++, ...req.body, createdAt: new Date().toISOString() };
  products.push(p);
  res.status(201).json(p);
});

// PUT /api/products/:id -- update penuh (pakai validasi)
router.put('/:id', validate, (req, res) => {
  const idx = products.findIndex(p => p.id == req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Produk tidak ditemukan' });
  products[idx] = { ...products[idx], ...req.body, id: +req.params.id };
  res.json(products[idx]);
});

// PATCH /api/products/:id -- update sebagian
router.patch('/:id', (req, res) => {
  const idx = products.findIndex(p => p.id == req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Produk tidak ditemukan' });
  Object.assign(products[idx], req.body);
  res.json(products[idx]);
});

// DELETE /api/products/:id -- hapus produk
router.delete('/:id', (req, res) => {
  const before = products.length;
  products = products.filter(p => p.id != req.params.id);
  if (products.length === before)
    return res.status(404).json({ error: 'Produk tidak ditemukan' });
  res.status(204).send();
});

module.exports = router;
