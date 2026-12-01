const router = require('express').Router();
const pool = require('../db');

// Ver el carrito con el detalle del producto
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.id, c.producto_id, p.nombre, p.precio, p.imagen, c.cantidad,
              (p.precio * c.cantidad) AS subtotal
       FROM carritos c
       JOIN productos p ON p.id = c.producto_id
       ORDER BY c.id`
    );
    const total = rows.reduce((acc, r) => acc + Number(r.subtotal), 0);
    res.json({ items: rows, total: Number(total.toFixed(2)) });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Agregar producto (si ya existe, suma la cantidad)
router.post('/', async (req, res) => {
  const { producto_id, cantidad = 1 } = req.body;
  if (!producto_id || cantidad < 1) {
    return res.status(400).json({ ok: false, mensaje: 'producto_id y cantidad (>=1) son obligatorios' });
  }
  try {
    const [prod] = await pool.query('SELECT stock FROM productos WHERE id = ?', [producto_id]);
    if (prod.length === 0) return res.status(404).json({ ok: false, mensaje: 'Producto no existe' });

    const [existe] = await pool.query('SELECT id, cantidad FROM carritos WHERE producto_id = ?', [producto_id]);
    const nueva = (existe[0]?.cantidad || 0) + Number(cantidad);
    if (nueva > prod[0].stock) return res.status(400).json({ ok: false, mensaje: 'Stock insuficiente' });

    if (existe.length) {
      await pool.query('UPDATE carritos SET cantidad = ? WHERE id = ?', [nueva, existe[0].id]);
    } else {
      await pool.query('INSERT INTO carritos (producto_id, cantidad) VALUES (?, ?)', [producto_id, cantidad]);
    }
    res.status(201).json({ ok: true, mensaje: 'Producto agregado al carrito' });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Cambiar cantidad
router.put('/:id', async (req, res) => {
  const { cantidad } = req.body;
  if (!cantidad || cantidad < 1) return res.status(400).json({ ok: false, mensaje: 'Cantidad inválida' });
  try {
    const [r] = await pool.query('UPDATE carritos SET cantidad = ? WHERE id = ?', [cantidad, req.params.id]);
    if (r.affectedRows === 0) return res.status(404).json({ ok: false, mensaje: 'Item no encontrado' });
    res.json({ ok: true, mensaje: 'Cantidad actualizada' });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Vaciar carrito
router.delete('/', async (req, res) => {
  try {
    await pool.query('DELETE FROM carritos');
    res.json({ ok: true, mensaje: 'Carrito vaciado' });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Quitar un item
router.delete('/:id', async (req, res) => {
  try {
    const [r] = await pool.query('DELETE FROM carritos WHERE id = ?', [req.params.id]);
    if (r.affectedRows === 0) return res.status(404).json({ ok: false, mensaje: 'Item no encontrado' });
    res.json({ ok: true, mensaje: 'Item eliminado' });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

module.exports = router;
