const pool = require('../config/db');

// 1. Crear Noticia NOTICIA
exports.crearNoticia = async (req, res) => {
    const { titulo, descripcion, fecha_expiracion } = req.body;
    try {
        const result = await pool.query(
            "INSERT INTO noticias (titulo, descripcion, fecha_expiracion) VALUES ($1, $2, $3) RETURNING *",
            [titulo, descripcion, fecha_expiracion]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Error al crear la noticia" });
    }
};

// 2. Obtener todas LAS NOTICIAS    
exports.obtenerNoticias = async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM noticias ORDER BY fecha_publicacion DESC");
        res.json(result.rows);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Error al obtener noticias" });
    }
};

// 3. Obtener una NOTICIA por IDN
exports.obtenerNoticiaPorId = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query("SELECT * FROM noticias WHERE id = $1", [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Noticia no encontrada" });
        }
        res.json(result.rows[0]);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Error al buscar la noticia" });
    }
};

// 4. Actualizar NOTICIA
exports.actualizarNoticia = async (req, res) => {
    const { id } = req.params;
    const datosParaActualizar = req.body;

    // 1. Definimos los campos que se permiten actualizar
    const camposPermitidos = ['titulo', 'descripcion', 'fecha_expiracion'];

    const llaves = Object.keys(datosParaActualizar).filter(key => camposPermitidos.includes(key));

    // Se debe enviar al menos un campo válido
    if (llaves.length === 0) {
        return res.status(400).json({ message: "Debes enviar al menos un campo (titulo, descripcion o fecha_expiracion) para actualizar" });
    }

    // Esto genera algo como: "titulo = $1, descripcion = $2"
    const setClause = llaves.map((key, index) => `${key} = $${index + 1}`).join(', ');
    
    // Obtenemos los valores correspondientes
    const valores = llaves.map(key => datosParaActualizar[key]);

    // Agregamos el ID al final del array de valores para la condición WHERE
    valores.push(id);

   
    const query = `UPDATE noticias SET ${setClause} WHERE id = $${valores.length} RETURNING *`;

    try {
        const result = await pool.query(query, valores);

        // Si no devolvió filas, es que el ID no existía
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Noticia no encontrada" });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Error al actualizar la noticia" });
    }
};



// 5. Eliminar Noticia
exports.eliminarNoticia = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query("DELETE FROM noticias WHERE id = $1 RETURNING *", [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Noticia no encontrada" });
        }
        res.json({ message: "Noticia eliminada correctamente" });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Error al eliminar" });
    }
};