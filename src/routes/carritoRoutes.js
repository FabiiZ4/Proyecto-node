const express = require('express');
const router = express.Router();
const carritoController = require('../controllers/carritoController');
const { verificarToken } = require('../middlewares/authMiddleware');

router.use(verificarToken); // Aplica el middleware a todas las rutas de abajo

router.get('/', carritoController.verCarrito);
router.post('/item', carritoController.agregarItem);
router.put('/item/:id', carritoController.actualizarCantidad);
router.delete('/item/:id', carritoController.eliminarItem);
router.delete('/', carritoController.vaciarCarrito);

module.exports = router;