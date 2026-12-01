# backend-tienda

API REST del carrito de compras (Node.js + Express + MySQL).

## Local
1. `npm install`
2. Copia `.env.example` a `.env` y coloca tu contraseña de Railway
3. `npm start`  →  http://localhost:3000/api/productos

## Rutas
- GET  /                 estado del servidor
- GET  /api/health       prueba la conexión a MySQL
- GET  /api/categorias
- GET  /api/productos
- GET  /api/productos/:id
- GET  /api/carrito
- POST /api/carrito      { "producto_id": 1, "cantidad": 2 }
- PUT  /api/carrito/:id  { "cantidad": 3 }
- DELETE /api/carrito/:id
- DELETE /api/carrito
- POST /api/compras      finaliza la compra
- GET  /api/compras
