-- Importar en la base "railway" de Railway
CREATE TABLE IF NOT EXISTS categorias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS productos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  descripcion TEXT,
  precio DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  imagen VARCHAR(255),
  categoria_id INT,
  FOREIGN KEY (categoria_id) REFERENCES categorias(id)
);

CREATE TABLE IF NOT EXISTS carritos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  producto_id INT NOT NULL,
  cantidad INT NOT NULL DEFAULT 1,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (producto_id) REFERENCES productos(id)
);

CREATE TABLE IF NOT EXISTS compras (
  id INT AUTO_INCREMENT PRIMARY KEY,
  producto_id INT NOT NULL,
  cantidad INT NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (producto_id) REFERENCES productos(id)
);

INSERT INTO categorias (nombre) VALUES ('Laptops'), ('Accesorios'), ('Celulares');

INSERT INTO productos (nombre, descripcion, precio, stock, imagen, categoria_id) VALUES
('Laptop Lenovo IdeaPad', 'Ryzen 5, 8GB RAM, 512GB SSD', 2199.00, 10, NULL, 1),
('Mouse inalámbrico', 'Mouse óptico 2.4GHz', 45.90, 50, NULL, 2),
('Teclado mecánico', 'Switch rojo, retroiluminado', 189.00, 25, NULL, 2),
('Smartphone Samsung A15', '128GB, 6GB RAM', 799.00, 15, NULL, 3),
('Audífonos Bluetooth', 'Cancelación de ruido', 129.50, 30, NULL, 2);
