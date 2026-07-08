const express = require('express')
const prisma = require('../db')

const router = express.Router()

const JENIS_VALID = ['pemasukan', 'pengeluaran']

function isAngkaPositif(nilai) {
  return typeof nilai === 'number' && !isNaN(nilai) && nilai > 0
}

// POST /api/transaksi — tambah transaksi
router.post('/', async (req, res, next) => {
  try {
    const { judul, jumlah, jenis, kategori, tanggal } = req.body

    if (!judul || jumlah === undefined || !jenis || !kategori) {
      return res.status(400).json({ message: 'judul, jumlah, jenis, dan kategori wajib diisi' })
    }
    if (!JENIS_VALID.includes(jenis)) {
      return res.status(400).json({ message: "jenis hanya boleh 'pemasukan' atau 'pengeluaran'" })
    }
    if (!isAngkaPositif(jumlah)) {
      return res.status(400).json({ message: 'jumlah harus berupa angka positif' })
    }

    const transaksi = await prisma.transaksi.create({
      data: {
        judul,
        jumlah,
        jenis,
        kategori,
        tanggal: tanggal ? new Date(tanggal) : new Date(),
        userId: req.user.userId,
      },
    })

    return res.status(201).json({
      message: 'Transaksi berhasil ditambahkan',
      transaksi,
    })
  } catch (err) {
    next(err)
  }
})

// GET /api/transaksi — lihat semua transaksi
router.get('/', async (req, res, next) => {
  try {
    const where = req.user.role === 'admin' ? {} : { userId: req.user.userId }

    const transaksi = await prisma.transaksi.findMany({
      where,
      orderBy: { tanggal: 'desc' },
      include: {
        user: { select: { id: true, nama: true, email: true } },
      },
    })

    return res.status(200).json(transaksi)
  } catch (err) {
    next(err)
  }
})

// GET /api/transaksi/ringkasan — HARUS didefinisikan sebelum /:id
router.get('/ringkasan', async (req, res, next) => {
  try {
    const where = req.user.role === 'admin' ? {} : { userId: req.user.userId }

    const semua = await prisma.transaksi.findMany({ where })

    let totalPemasukan = 0
    let totalPengeluaran = 0
    for (const t of semua) {
      if (t.jenis === 'pemasukan') totalPemasukan += t.jumlah
      else if (t.jenis === 'pengeluaran') totalPengeluaran += t.jumlah
    }

    return res.status(200).json({
      totalPemasukan,
      totalPengeluaran,
      saldo: totalPemasukan - totalPengeluaran,
    })
  } catch (err) {
    next(err)
  }
})

// GET /api/transaksi/:id — detail transaksi
router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id)
    const transaksi = await prisma.transaksi.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, nama: true, email: true } },
      },
    })

    if (!transaksi) {
      return res.status(404).json({ message: 'Transaksi tidak ditemukan' })
    }
    if (transaksi.userId !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Tidak boleh mengakses transaksi ini' })
    }

    return res.status(200).json(transaksi)
  } catch (err) {
    next(err)
  }
})

// PUT /api/transaksi/:id — update transaksi (partial)
router.put('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id)
    const transaksi = await prisma.transaksi.findUnique({ where: { id } })

    if (!transaksi) {
      return res.status(404).json({ message: 'Transaksi tidak ditemukan' })
    }
    if (transaksi.userId !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Tidak boleh mengubah transaksi ini' })
    }

    const { judul, jumlah, jenis, kategori, tanggal } = req.body

    if (jenis !== undefined && !JENIS_VALID.includes(jenis)) {
      return res.status(400).json({ message: "jenis hanya boleh 'pemasukan' atau 'pengeluaran'" })
    }
    if (jumlah !== undefined && !isAngkaPositif(jumlah)) {
      return res.status(400).json({ message: 'jumlah harus berupa angka positif' })
    }

    const data = {}
    if (judul !== undefined) data.judul = judul
    if (jumlah !== undefined) data.jumlah = jumlah
    if (jenis !== undefined) data.jenis = jenis
    if (kategori !== undefined) data.kategori = kategori
    if (tanggal !== undefined) data.tanggal = new Date(tanggal)

    const updated = await prisma.transaksi.update({ where: { id }, data })

    return res.status(200).json({
      message: 'Transaksi berhasil diupdate',
      transaksi: updated,
    })
  } catch (err) {
    next(err)
  }
})

// DELETE /api/transaksi/:id — hapus transaksi
router.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id)
    const transaksi = await prisma.transaksi.findUnique({ where: { id } })

    if (!transaksi) {
      return res.status(404).json({ message: 'Transaksi tidak ditemukan' })
    }
    if (transaksi.userId !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Tidak boleh menghapus transaksi ini' })
    }

    await prisma.transaksi.delete({ where: { id } })

    return res.status(200).json({ message: 'Transaksi berhasil dihapus' })
  } catch (err) {
    next(err)
  }
})

module.exports = router
