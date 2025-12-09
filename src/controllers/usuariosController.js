const pool = require('../config/db');

// Obtener todos los usuarios
exports.obtenerUsuarios = async (req, res) => {
    try {
        const result = await pool.query('SELECT id, nombre_usuario, email, rol_id, fecha_creacion FROM usuarios');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Obtener un usuario por ID
exports.obtenerUsuario = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('SELECT id, nombre_usuario, email, rol_id FROM usuarios WHERE id = $1', [id]);
        if (result.rows.length === 0) return res.status(404).json({ mensaje: 'Usuario no encontrado' });
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Actualizar usuario
exports.actualizarUsuario = async (req, res) => {
    const { id } = req.params;
    const datosParaActualizar = req.body;

    // 1. Campos permitidos: SOLO nombre y email
    const camposPermitidos = ['nombre_usuario', 'email'];

    const llaves = Object.keys(datosParaActualizar).filter(key => camposPermitidos.includes(key));

    // Si no envían ni nombre ni email, devolvemos error
    if (llaves.length === 0) {
        return res.status(400).json({ message: "Debes enviar nombre_usuario o email para actualizar" });
    }

    const setClause = llaves.map((key, index) => `${key} = $${index + 1}`).join(', ');
    const valores = llaves.map(key => datosParaActualizar[key]);

    // Agregamos el ID al final para el WHERE
    valores.push(id);

    // Query Final
    const query = `
        UPDATE usuarios 
        SET ${setClause} 
        WHERE id = $${valores.length} 
        RETURNING id, nombre_usuario, email, rol_id, fecha_creacion
    `;

    try {
        const result = await pool.query(query, valores);

        // Verificamos si el usuario existe
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Usuario no encontrado" });
        }

        res.json({
            message: "Usuario actualizado correctamente",
            usuario: result.rows[0]
        });

    } catch (error) {
        // El email o nombre de usuario ya existe
        if (error.code === '23505') {
            return res.status(400).json({ message: "El email o nombre de usuario ya está en uso por otra persona" });
        }
        console.error(error.message);
        res.status(500).json({ error: error.message });
    }
};


// Eliminar usuario
exports.eliminarUsuario = async (req, res) => {
    const { id } = req.params;

    try {
        // 1. Ejecutamos DELETE y pedimos que nos devuelva datos básicos del borrado
        const result = await pool.query(
            "DELETE FROM usuarios WHERE id = $1 RETURNING id, nombre_usuario, email", 
            [id]
        );

        // 2. Verificamos si realmente se borró algo
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Usuario no encontrado" });
        }

        // 3. Respuesta de éxito
        res.json({ 
            message: "Usuario eliminado correctamente",
            usuario_eliminado: result.rows[0] // Mostramos a quién borramos
        });

    } catch (error) {
        // Validación extra: Si el usuario tiene pedidos o carritos, la DB no dejará borrarlo
        if (error.code === '23503') {
            return res.status(400).json({ 
                message: "No se puede eliminar el usuario porque tiene historial de pedidos o carritos activos." 
            });
        }

        console.error(error.message);
        res.status(500).json({ error: error.message });
    }
};