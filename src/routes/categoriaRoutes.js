const express = require('express');
const router = express.Router();
const categoriasController = require('../controllers/categoriasController');
const { verificarToken, esAdmin } = require('../middlewares/authMiddleware');

router.get('/', categoriasController.obtenerCategorias);
router.get('/:id', categoriasController.obtenerCategoria);
router.post('/', [verificarToken, esAdmin], categoriasController.crearCategoria);
router.put('/:id', [verificarToken, esAdmin], categoriasController.actualizarCategoria);
router.delete('/:id', [verificarToken, esAdmin], categoriasController.eliminarCategoria);

module.exports = router;