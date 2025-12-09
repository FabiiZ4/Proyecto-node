const express = require('express');
const app = express();
const cors = require('cors');
// Como el .env está en la misma carpeta que app.js, esto funciona directo:
require('dotenv').config(); 

// 1. IMPORTAR RUTAS
const authRoutes = require('./routes/authRoutes');
const usuarioRoutes = require('./routes/usuarioRoutes');
const categoriaRoutes = require('./routes/categoriaRoutes');
const productoRoutes = require('./routes/productoRoutes');
const carritoRoutes = require('./routes/carritoRoutes');
const pedidoRoutes = require('./routes/pedidoRoutes');
const noticiasRoutes = require('./routes/noticiasRoutes'); 

// 2. MIDDLEWARES GLOBALES
app.use(cors());
app.use(express.json());

// 3. DEFINIR RUTAS BASE
app.use('/api/auth', authRoutes);
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/categorias', categoriaRoutes);
app.use('/api/productos', productoRoutes);
app.use('/api/carrito', carritoRoutes);
app.use('/api/carrito', carritoRoutes);
app.use('/api/pedidos', pedidoRoutes);
app.use('/api/noticias', noticiasRoutes);

// 4. INICIAR SERVIDOR
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor backend corriendo en puerto ${PORT}`);
});