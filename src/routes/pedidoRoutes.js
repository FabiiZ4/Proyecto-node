const express = require('express');
const router = express.Router();
const controller = require('../controllers/pedidosController');
const { verificarToken } = require('../middlewares/authMiddleware');

router.use(verificarToken); // Todo requiere login

router.post('/checkout', controller.checkout);
router.get('/', controller.misPedidos);

module.exports = router;