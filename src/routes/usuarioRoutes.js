const express = require('express');
const router = express.Router();
const usuariosController = require('../controllers/usuariosController');
const { verificarToken, esAdmin } = require('../middlewares/authMiddleware');

router.get('/', [verificarToken, esAdmin], usuariosController.obtenerUsuarios);
router.get('/:id', [verificarToken, esAdmin], usuariosController.obtenerUsuario);
router.put('/:id', [verificarToken, esAdmin], usuariosController.actualizarUsuario);
router.delete('/:id', [verificarToken, esAdmin], usuariosController.eliminarUsuario);

module.exports = router;