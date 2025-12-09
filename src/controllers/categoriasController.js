const pool = require('../config/db');

//obtenemos todas las categorías
exports.obtenerCategorias = async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM categorias');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

//obtenemos una categoría por ID
exports.obtenerCategoria = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('SELECT * FROM categorias WHERE id = $1', [id]);
        if (result.rows.length === 0) return res.status(404).json({ mensaje: 'Categoría no encontrada' });
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

//creamos una nueva categoría
exports.crearCategoria = async (req, res) => {
    const { nombre, descripcion } = req.body;
    try {
        const result = await pool.query(
            'INSERT INTO categorias (nombre, descripcion) VALUES ($1, $2) RETURNING *',
            [nombre, descripcion]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

//actualizamos una categoría existente
exports.actualizarCategoria = async (req, res) => {
    const { id } = req.params;
    const datosParaActualizar = req.body; // Ej: { nombre: "Nuevo Nombre" }

    // 1. Campos que permitimos tocar en la tabla categorias
    const camposPermitidos = ['nombre', 'descripcion'];

    // 2. Filtramos para usar solo datos válidos
    const llaves = Object.keys(datosParaActualizar).filter(key => camposPermitidos.includes(key));

    // Si el body está vacío o trae campos raros
    if (llaves.length === 0) {
        return res.status(400).json({ message: "Debes enviar nombre o descripcion para actualizar" });
    }

    // 3. Construcción dinámica de la Query (Igual que en productos)
    const setClause = llaves.map((key, index) => `${key} = $${index + 1}`).join(', ');
    const valores = llaves.map(key => datosParaActualizar[key]);
    
    // Agregamos el ID al final
    valores.push(id);

    const query = `UPDATE categorias SET ${setClause} WHERE id = $${valores.length} RETURNING *`;

    try {
        const result = await pool.query(query, valores);

        // --- AQUÍ ESTÁ LA MAGIA PARA DETECTAR SI EXISTE O NO ---
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Categoría no encontrada' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        // Manejo de error si intentas poner un nombre que ya existe (Unique constraint)
        if (error.code === '23505') {
            return res.status(400).json({ message: 'Ya existe una categoría con ese nombre' });
        }
        console.error(error.message);
        res.status(500).json({ error: error.message });
    }
};


//eliminamos una categoría
exports.eliminarCategoria = async (req, res) => {
    const { id } = req.params;
    try {
        // AGREGAMOS "RETURNING *" para saber qué se borró
        const result = await pool.query("DELETE FROM categorias WHERE id = $1 RETURNING *", [id]);

        // Si el array de filas está vacío, es que no encontró el ID
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Categoría no encontrada" });
        }

        res.json({ message: "Categoría eliminada correctamente" });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ error: error.message });
    }
};