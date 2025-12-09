const express = require('express');
const router = express.Router();
const noticiasController = require('../controllers/noticiasController');


const { verificarToken, esAdmin } = require('../middlewares/authMiddleware');

// ZONA PÚBLICA (Cualquiera puede leer)
router.get('/', noticiasController.obtenerNoticias);
router.get('/:id', noticiasController.obtenerNoticiaPorId);

// ZONA PROTEGIDAS (Requiere token Login)
router.use(verificarToken); 

// ZONA DE ADMINISTRADOR (Requiere rol admin)
router.use(esAdmin);

// Rutas de modificación (Crear, Actualizar, Borrar)
router.post('/', noticiasController.crearNoticia);
router.put('/:id', noticiasController.actualizarNoticia);
router.delete('/:id', noticiasController.eliminarNoticia);

module.exports = router;