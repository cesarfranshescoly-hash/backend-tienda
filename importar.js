require('dotenv').config();
const fs = require('fs');
const mysql = require('mysql2/promise');

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    multipleStatements: true
  });
  await conn.query(fs.readFileSync(__dirname + '/schema.sql', 'utf8'));
  console.log('Tablas creadas correctamente');
  await conn.end();
})().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
