const router = require('express').Router();
const pool = require('../db');

// Historial de compras
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT co.id, co.producto_id, p.nombre, co.cantidad, co.precio_unitario, co.subtotal, co.fecha
       FROM compras co
       JOIN productos p ON p.id = co.producto_id
       ORDER BY co.fecha DESC, co.id DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Finalizar compra: pasa el carrito a compras, descuenta stock y vacía el carrito
router.post('/', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [items] = await conn.query(
      `SELECT c.producto_id, c.cantidad, p.precio, p.stock
       FROM carritos c JOIN productos p ON p.id = c.producto_id
       FOR UPDATE`
    );
    if (items.length === 0) {
      await conn.rollback();
      return res.status(400).json({ ok: false, mensaje: 'El carrito está vacío' });
    }

    let total = 0;
    for (const it of items) {
      if (it.cantidad > it.stock) {
        await conn.rollback();
        return res.status(400).json({ ok: false, mensaje: `Stock insuficiente para el producto ${it.producto_id}` });
      }
      const subtotal = Number(it.precio) * it.cantidad;
      total += subtotal;
      await conn.query(
        'INSERT INTO compras (producto_id, cantidad, precio_unitario, subtotal) VALUES (?, ?, ?, ?)',
        [it.producto_id, it.cantidad, it.precio, subtotal]
      );
      await conn.query('UPDATE productos SET stock = stock - ? WHERE id = ?', [it.cantidad, it.producto_id]);
    }

    await conn.query('DELETE FROM carritos');
    await conn.commit();
    res.status(201).json({ ok: true, mensaje: 'Compra realizada', total: Number(total.toFixed(2)) });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ ok: false, error: err.message });
  } finally {
    conn.release();
  }
});

module.exports = router;
