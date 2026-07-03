const router = require('express').Router();
const prisma = require('../db');

// ========================================
// GET /api/todos
// Mengambil semua todo (terbaru tampil pertama)
// ========================================
router.get('/', async (req, res) => {
  try {
    const todos = await prisma.todo.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json(todos);
  } catch (e) {
    res.status(500).json({
      message: e.message,
    });
  }
});

// ========================================
// POST /api/todos
// Membuat todo baru
// ========================================
router.post('/', async (req, res) => {
  const { text } = req.body;

  if (!text?.trim()) {
    return res.status(400).json({
      message: 'Text kosong',
    });
  }

  try {
    const todo = await prisma.todo.create({
      data: {
        text: text.trim(),
      },
    });

    res.status(201).json(todo);
  } catch (e) {
    res.status(500).json({
      message: e.message,
    });
  }
});

// ========================================
// PATCH /api/todos/:id
// Mengubah status done (true/false)
// ========================================
router.patch('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);

  try {
    const todo = await prisma.todo.update({
      where: {
        id,
      },
      data: {
        done: req.body.done,
      },
    });

    res.json(todo);
  } catch (e) {
    res.status(404).json({
      message: 'Tidak ditemukan',
    });
  }
});

// ========================================
// DELETE /api/todos/:id
// Menghapus satu todo
// ========================================
router.delete('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);

  try {
    await prisma.todo.delete({
      where: {
        id,
      },
    });

    // 204 = No Content
    res.status(204).send();
  } catch (e) {
    res.status(404).json({
      message: 'Tidak ditemukan',
    });
  }
});

// ========================================
// Export Router
// ========================================
module.exports = router;