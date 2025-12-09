const pool = require('../config/db');

//OBTENER TODOS LOS PRODUCTOS
exports.obtenerProductos = async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM productos');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

//OBTENR PRODUCTO POR ID
exports.obtenerProducto = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('SELECT * FROM productos WHERE id = $1', [id]);
        if (result.rows.length === 0) return res.status(404).json({ mensaje: 'Producto no encontrado' });
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};



// Crear un nuevo producto
exports.crearProducto = async (req, res) => {
    const { nombre, descripcion, precio, stock, imagen_url, categoria_id } = req.body;

    try {
        const result = await pool.query(
            "INSERT INTO productos (nombre, descripcion, precio, stock, imagen_url, categoria_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
            [nombre, descripcion, precio, stock, imagen_url, categoria_id]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        if (error.code === '23503') {
            return res.status(400).json({ message: 'La categoría especificada no existe' });//VERIFICO LA CATEGORAI
        }
        
        console.error(error.message);
        res.status(500).json({ error: error.message });
    }
};

//ACTUALIZAR PRODUCTO
exports.actualizarProducto = async (req, res) => {
    const { id } = req.params;
    const datosParaActualizar = req.body;

    // 1. Campos permitidos
    const camposPermitidos = ['nombre', 'descripcion', 'precio', 'stock', 'imagen_url', 'categoria_id'];
    
    // 2. Filtramos el body
    const llaves = Object.keys(datosParaActualizar).filter(key => camposPermitidos.includes(key));

    if (llaves.length === 0) {
        return res.status(400).json({ message: "Debes enviar al menos un campo para actualizar" });
    }

    // 3. Construcción dinámica de la Query
    const setClause = llaves.map((key, index) => `${key} = $${index + 1}`).join(', ');
    const valores = llaves.map(key => datosParaActualizar[key]);

    valores.push(id); // ID al final para el WHERE

    const query = `UPDATE productos SET ${setClause} WHERE id = $${valores.length} RETURNING *`;

    try {
        const result = await pool.query(query, valores);

        // Caso: El producto ID no existe
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Producto no encontrado' });
        }

        res.json(result.rows[0]);

    } catch (error) {
        if (error.code === '23503') {
            return res.status(400).json({ message: 'La categoría especificada no existe' });
        }

        console.error(error.message);
        res.status(500).json({ error: error.message });
    }
};


//ELIMINAR PRODUCTO
exports.eliminarProducto = async (req, res) => {
    const { id } = req.params;
    try {
        // Modificamos la query agregando "RETURNING *"
        const result = await pool.query('DELETE FROM productos WHERE id = $1 RETURNING *', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        const eliminado = result.rows[0];

        res.json({ 
            mensaje: 'Producto eliminado', 
            producto: {
                id: eliminado.id,
                categoria_id: eliminado.categoria_id, 
                nombre: eliminado.nombre,
                descripcion: eliminado.descripcion
            }
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};