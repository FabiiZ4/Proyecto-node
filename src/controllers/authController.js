const pool = require('../config/db'); 
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.registro = async (req, res) => {
    const { nombre_usuario, email, password } = req.body;
    try {
        // Encriptar contraseña
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password, salt);

        // Rol por defecto: 2 (Cliente)
        const result = await pool.query(
            'INSERT INTO usuarios (nombre_usuario, email, password, rol_id) VALUES ($1, $2, $3, 2) RETURNING id, nombre_usuario, email',
            [nombre_usuario, email, hash]
        );
        res.status(201).json({ mensaje: 'Usuario registrado', usuario: result.rows[0] });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.registro = async (req, res) => {
    const { nombre_usuario, email, password } = req.body;
    
    try {
        // Consultamos si el email ya existe 
        const verificarEmail = await pool.query('SELECT * FROM usuarios WHERE email = $1', [email]);

        if (verificarEmail.rows.length > 0) {
            // si existe ya existe el email retorna lo de abajo.
            return res.status(400).json({ mensaje: 'Este correo electrónico ya está registrado.' });
        }
        // -----------------------------------

        // Encriptar contraseña
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password, salt);

        // Rol por defecto: 2 (Cliente).
        const result = await pool.query(
            'INSERT INTO usuarios (nombre_usuario, email, password, rol_id) VALUES ($1, $2, $3, 2) RETURNING id, nombre_usuario, email',
            [nombre_usuario, email, hash]
        );
        
        res.status(201).json({ mensaje: 'Usuario registrado exitosamente', usuario: result.rows[0] });

    } catch (error) {
        console.error(error); 
        res.status(500).json({ error: error.message });
    }
};

exports.login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const result = await pool.query(
            `SELECT u.id, u.nombre_usuario, u.password, r.nombre as rol_nombre 
             FROM usuarios u 
             JOIN roles r ON u.rol_id = r.id 
             WHERE u.email = $1`, 
            [email]
        );

        if (result.rows.length === 0) return res.status(404).json({ mensaje: 'Usuario no encontrado' });

        const usuario = result.rows[0];
        const passValida = await bcrypt.compare(password, usuario.password);
        
        if (!passValida) return res.status(401).json({ mensaje: 'Contraseña incorrecta' });

        const token = jwt.sign(
            { id: usuario.id, rol: usuario.rol_nombre, email: email }, 
            process.env.JWT_SECRET, 
            { expiresIn: '2h' }
        );

        res.json({ token, usuario: { id: usuario.id, nombre: usuario.nombre_usuario, rol: usuario.rol_nombre } });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};