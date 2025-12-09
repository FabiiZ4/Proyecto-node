--Nombre Base de datos soft2 

--Copiar y Pegar tal cual 

-- 1. TABLA ROLES
CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(20) UNIQUE NOT NULL -- 'admin', 'cliente'
);

-- 2. TABLA USUARIOS
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nombre_usuario VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    rol_id INTEGER REFERENCES roles(id),
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. TABLA CATEGORIAS
CREATE TABLE categorias (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) UNIQUE NOT NULL,
    descripcion TEXT
);

-- 4. TABLA PRODUCTOS
CREATE TABLE productos (
    id SERIAL PRIMARY KEY,
    categoria_id INTEGER REFERENCES categorias(id) ON DELETE SET NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10, 2) NOT NULL CHECK (precio >= 0),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    imagen_url VARCHAR(255),
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. TABLA CARRITOS
CREATE TABLE carritos (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
    estado VARCHAR(20) DEFAULT 'activo', -- 'activo', 'convertido_pedido'
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. TABLA ITEMS DEL CARRITO
CREATE TABLE items_carrito (
    id SERIAL PRIMARY KEY,
    carrito_id INTEGER REFERENCES carritos(id) ON DELETE CASCADE,
    producto_id INTEGER REFERENCES productos(id) ON DELETE CASCADE,
    cantidad INTEGER NOT NULL CHECK (cantidad > 0),
    UNIQUE(carrito_id, producto_id)
);

-- 7. TABLA PEDIDOS (Para historial de compras)
CREATE TABLE pedidos (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
    total DECIMAL(10, 2) NOT NULL,
    fecha_pedido TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. DETALLES DEL PEDIDO (Snapshot de la compra)
CREATE TABLE detalles_pedido (
    id SERIAL PRIMARY KEY,
    pedido_id INTEGER REFERENCES pedidos(id) ON DELETE CASCADE,
    producto_id INTEGER REFERENCES productos(id),
    cantidad INTEGER NOT NULL,
    precio_unitario DECIMAL(10, 2) NOT NULL
);

-- 9. TABLA NOTICIAS
CREATE TABLE noticias (
    id SERIAL PRIMARY KEY,                  -- Autoincremental (1, 2, 3...)
    titulo VARCHAR(255) NOT NULL,           -- Título de la noticia
    descripcion TEXT,                       -- Cuerpo o descripción
    fecha_publicacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- Cuándo se publicó
    fecha_expiracion TIMESTAMP              -- Cuándo deja de ser relevante (opcional)
);



--DATOS CARGADO 
-- 1. INSERTAR 10 CATEGORÍAS (Estilo Japonés y Gres)
INSERT INTO categorias (nombre, descripcion) VALUES
('Vajilla Wabi-Sabi', 'Platos y cuencos con estética rústica e imperfecta'),
('Ceremonia del Té', 'Utensilios tradicionales para té matcha y sencha'),
('Jarrones Ikebana', 'Recipientes diseñados para arreglos florales japoneses'),
('Sake Sets', 'Botellas (tokkuri) y vasos (ochoko) para servir sake'),
('Tazones Ramen', 'Bowls profundos de gran capacidad para sopas y fideos'),
('Mishima & Esgrafiado', 'Piezas con técnicas de incrustación de arcilla de otro color'),
('Esmaltes Shino', 'Cerámica con el característico esmalte blanco lechoso y marcas de fuego'),
('Tazas Yunomi', 'Tazas altas para té de uso diario sin asa'),
('Platos para Sushi', 'Bandejas rectangulares y salseras pequeñas'),
('Decoración Zen', 'Figuras y objetos ornamentales minimalistas');


-- 2. INSERTAR 20 PRODUCTOS (Relacionados con las categorías de arriba IDs 1-10)
INSERT INTO productos (categoria_id, nombre, descripcion, precio, stock, imagen_url) VALUES
-- Categoría 1: Vajilla Wabi-Sabi
(1, 'Plato Llano "Piedra de Río"', 'Plato irregular con esmalte gris mate y bordes quemados.', 25000.00, 15, 'url_plato_piedra.jpg'),
(1, 'Bowl de Arroz "Tierra"', 'Pequeño bowl para gohan con texturas naturales.', 12000.00, 30, 'url_bowl_tierra.jpg'),
-- Categoría 2: Ceremonia del Té
(2, 'Chawan "Nieve de Primavera"', 'Cuenco tradicional para batir matcha, esmalte blanco craquelado.', 45000.00, 5, 'url_chawan_nieve.jpg'),
(2, 'Batidor Chasen de Bambú', 'Batidor artesanal de 80 varillas (accesorio importado).', 18000.00, 20, 'url_chasen.jpg'),
-- Categoría 3: Jarrones Ikebana
(3, 'Florero Suiban Negro', 'Recipiente bajo y ancho para arreglos moribana.', 35000.00, 8, 'url_suiban_negro.jpg'),
(3, 'Jarrón Alto "Cambios de Otoño"', 'Jarrón cilíndrico con esmaltes rojizos y ocres.', 42000.00, 6, 'url_jarron_otono.jpg'),
-- Categoría 4: Sake Sets
(4, 'Set de Sake "Noche Azul"', 'Incluye 1 tokkuri y 4 ochokos en azul cobalto.', 38000.00, 10, 'url_sake_azul.jpg'),
(4, 'Vasito Ochoko "Pino"', 'Vaso individual pintado a mano con motivos de pino.', 6000.00, 50, 'url_ochoko_pino.jpg'),
-- Categoría 5: Tazones Ramen
(5, 'Ramen Bowl "Dragón"', 'Tazón de 1 litro con esmalte tenmoku oscuro.', 28000.00, 12, 'url_ramen_dragon.jpg'),
(5, 'Ramen Bowl "Cielo"', 'Tazón celeste claro con borde marrón óxido.', 28000.00, 12, 'url_ramen_cielo.jpg'),
-- Categoría 6: Mishima
(6, 'Taza de Café Mishima', 'Taza con incrustaciones de flores blancas sobre arcilla oscura.', 22000.00, 18, 'url_taza_mishima.jpg'),
(6, 'Plato de Postre "Flores de Cerezo"', 'Técnica mishima con patrón de sakura.', 19000.00, 15, 'url_postre_sakura.jpg'),
-- Categoría 7: Esmaltes Shino
(7, 'Cuenco de Té Shino', 'Esmalte grueso con "piel de naranja" y marcas de carbón.', 32000.00, 7, 'url_cuenco_shino.jpg'),
(7, 'Bandeja Ovalada Shino', 'Bandeja para servir con manchas feldespáticas.', 40000.00, 4, 'url_bandeja_shino.jpg'),
-- Categoría 8: Tazas Yunomi
(8, 'Yunomi "Olas del Mar"', 'Taza sin asa con textura tallada a mano imitando olas.', 15000.00, 25, 'url_yunomi_olas.jpg'),
(8, 'Yunomi "Bosque de Bambú"', 'Esmalte verde celadón translúcido.', 16000.00, 20, 'url_yunomi_bambu.jpg'),
-- Categoría 9: Platos para Sushi
(9, 'Plato Rectangular "Pizarra"', 'Acabado negro mate imitando piedra pizarra.', 20000.00, 20, 'url_sushi_negro.jpg'),
(9, 'Set de Salseras "Gota"', 'Juego de 3 salseras pequeñas para soja.', 12000.00, 30, 'url_salseras.jpg'),
-- Categoría 10: Decoración Zen
(10, 'Incensario "Loto"', 'Quemador de incienso con forma de flor de loto.', 14000.00, 15, 'url_incensario.jpg'),
(10, 'Campana de Viento Furin', 'Campana cerámica que suena con la brisa.', 18000.00, 10, 'url_furin.jpg');

-- 3. INSERTAR 5 NOTICIAS (Contexto del taller y ventas)
INSERT INTO noticias (titulo, descripcion, fecha_publicacion, fecha_expiracion) VALUES
('Apertura de Cupos Taller de Torno', 'Liberamos 5 cupos para el taller intensivo de torno alfarero este mes. ¡Reserva el tuyo!', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP + INTERVAL '1 month'),
('Nueva Colección "Invierno en Kyoto"', 'Ya disponible nuestra nueva serie de piezas inspiradas en los templos nevados de Japón.', CURRENT_TIMESTAMP, NULL),
('Feria de Diseño este Sábado', 'Estaremos presentes en la feria de diseño local en el Parque Central. Ven a ver las piezas en vivo.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP + INTERVAL '5 days'),
('Cuidado de tu Cerámica Gres', 'Consejos prácticos para que tus piezas duren toda la vida: evitar choques térmicos y uso de lavavajillas.', CURRENT_TIMESTAMP - INTERVAL '2 days', NULL),
('Horno nuevo, Nuevos Esmaltes', 'Estamos probando nuestro nuevo horno de alta temperatura. Pronto verán resultados con esmaltes de reducción.', CURRENT_TIMESTAMP - INTERVAL '1 week', NULL);



--PARA CONSEGUIR TOKENS, PRIMERO HAY QUE CREAR USUARIOS DESDE POSTAMAN, REQUERIMIENTO 1, 
--formato JSON: que se envia en el requerimiento 1

--{
--  "nombre_usuario": "Salinas Admin",
--  "email": "salinas@gmail.com",
--  "password": "salinas123"
--}

--Luego editar los permisos que tiene desde la base de datos, pasando de rol usuario 2(cliente) a 1(admin)
UPDATE usuarios
SET rol_id = 1
WHERE email = 'salinas@gmail.com';



