require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// Ruta raíz: comprueba que el servidor está vivo
app.get('/', (req, res) => {
  res.json({ ok: true, mensaje: 'API Tienda funcionando', rutas: ['/api/productos', '/api/categorias', '/api/carrito', '/api/compras', '/api/health'] });
});

// Comprueba la conexión a MySQL
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, db: 'conectada' });
  } catch (err) {
    res.status(500).json({ ok: false, db: 'error', detalle: err.message });
  }
});

app.use('/api/categorias', require('./routes/categorias'));
app.use('/api/productos', require('./routes/productos'));
app.use('/api/carrito', require('./routes/carrito'));
app.use('/api/compras', require('./routes/compras'));

app.use((req, res) => res.status(404).json({ ok: false, mensaje: 'Ruta no encontrada' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor escuchando en el puerto ${PORT}`));
