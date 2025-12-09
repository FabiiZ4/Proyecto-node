const pool = require('../config/db');

// Ver carrito del usuario logueado
exports.verCarrito = async (req, res) => {
    const usuario_id = req.usuario.id; 

    try {
        const query = `
            SELECT 
                i.id, 
                i.cantidad, 
                p.id as producto_id,
                p.nombre, 
                p.precio, 
                p.imagen_url,
                (p.precio * i.cantidad) as subtotal_item
            FROM carritos c
            JOIN items_carrito i ON c.id = i.carrito_id
            JOIN productos p ON i.producto_id = p.id
            WHERE c.usuario_id = $1 AND c.estado = 'activo';
        `;

        const result = await pool.query(query, [usuario_id]);

        if (result.rows.length === 0) {
            return res.json({ 
                message: "Tu carrito está vacío", 
                items: [], 
                total_compra: 0 
            });
        }

        // Calcular el total de la compra
        const total = result.rows.reduce((acumulador, item) => {
            // asegurar que sea flotante 
            return acumulador + parseFloat(item.subtotal_item);
        }, 0);

        res.json({
            items: result.rows,          
            total_compra: total          
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ error: error.message });
    }
};

// Agregar item, se crea el carrito si no existe
exports.agregarItem = async (req, res) => {
    const usuario_id = req.usuario.id;
    const { producto_id, cantidad } = req.body;

    // Validación básica
    if (!cantidad || cantidad <= 0) {
        return res.status(400).json({ message: "La cantidad debe ser mayor a 0" });
    }

    try {
        // 1. Verificar Stock 
        const prodResult = await pool.query("SELECT stock FROM productos WHERE id = $1", [producto_id]);
        
        if (prodResult.rows.length === 0) {
            return res.status(404).json({ message: "Producto no encontrado" });
        }

        const stockDisponible = prodResult.rows[0].stock;

        if (cantidad > stockDisponible) {
            return res.status(400).json({ 
                message: `Stock insuficiente. Disponible: ${stockDisponible}` 
            });
        }

        // 2. Obtener o Crear Carrito 
        let resultCarrito = await pool.query(
            "SELECT id FROM carritos WHERE usuario_id = $1 AND estado = 'activo'",
            [usuario_id]
        );

        let carrito_id;
        if (resultCarrito.rows.length === 0) {
            const nuevoCarrito = await pool.query(
                "INSERT INTO carritos (usuario_id) VALUES ($1) RETURNING id",
                [usuario_id]
            );
            carrito_id = nuevoCarrito.rows[0].id;
        } else {
            carrito_id = resultCarrito.rows[0].id;
        }

        // 3. agrega un producto a un carrito de compras y si el producto ya estaba en ese carrito actualiza la cantidad
        const query = `
            INSERT INTO items_carrito (carrito_id, producto_id, cantidad)
            VALUES ($1, $2, $3)
            ON CONFLICT (carrito_id, producto_id) 
            DO UPDATE SET cantidad = items_carrito.cantidad + EXCLUDED.cantidad
            RETURNING *;
        `;
        const result = await pool.query(query, [carrito_id, producto_id, cantidad]);

        res.status(201).json({
            message: "Producto agregado al carrito",
            item: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ error: error.message });
    }
};

// Modificar cantidad de un item
exports.actualizarCantidad = async (req, res) => {
    const { id } = req.params; // ID del item en items_carrito
    const { cantidad: nuevaCantidad } = req.body;

    if (!nuevaCantidad || nuevaCantidad <= 0) {
        return res.status(400).json({ message: "La cantidad debe ser mayor a 0" });
    }

    try {
        // 1. Obtener información del item (qué producto es)
        const itemResult = await pool.query(
            "SELECT producto_id FROM items_carrito WHERE id = $1",
            [id]
        );

        if (itemResult.rows.length === 0) {
            return res.status(404).json({ message: "El item no existe en el carrito" });
        }

        const producto_id = itemResult.rows[0].producto_id;

        // 2. Verificar Stock disponible 
        const prodResult = await pool.query(
            "SELECT nombre, stock FROM productos WHERE id = $1", 
            [producto_id]
        );
        
        const producto = prodResult.rows[0];

        if (nuevaCantidad > producto.stock) {
            return res.status(400).json({ 
                message: `Stock insuficiente. Solo quedan ${producto.stock} unidades de ${producto.nombre}.`
            });
        }

        // 3. Actualizar la cantidad en el carrito 
        const updateQuery = `
            UPDATE items_carrito 
            SET cantidad = $1 
            WHERE id = $2 
            RETURNING cantidad
        `;
        
        await pool.query(updateQuery, [nuevaCantidad, id]);

        res.json({
            message: "Cantidad actualizada correctamente",
            producto: producto.nombre,
            nueva_cantidad: nuevaCantidad
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ error: error.message });
    }
};

// Eliminar un item específico
exports.eliminarItem = async (req, res) => {
    const { id } = req.params; // ID del item en la tabla items_carrito

    try {
        // Usamos una CTE para borrar y obtener el nombre del producto en un solo paso
        // NO tocamos el stock de la tabla productos
        const query = `
            WITH item_eliminado AS (
                DELETE FROM items_carrito
                WHERE id = $1
                RETURNING producto_id, cantidad
            )
            SELECT p.nombre, i.cantidad
            FROM item_eliminado i
            JOIN productos p ON i.producto_id = p.id;
        `;

        const result = await pool.query(query, [id]);

        // Verificación que el item exista en el carrito
        if (result.rows.length === 0) {
            return res.status(404).json({ 
                message: 'El item no existe en el carrito' 
            });
        }

        const { nombre, cantidad } = result.rows[0];

        res.json({ 
            message: 'Item eliminado del carrito',
            producto: nombre,
            cantidad_eliminada: cantidad
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ error: error.message });
    }
};


// Vaciar todo el carrito activo
exports.vaciarCarrito = async (req, res) => {
    const usuario_id = req.usuario.id;

    try {
        // 1. Identificar el carrito activo
        const carritoRes = await pool.query(
            "SELECT id FROM carritos WHERE usuario_id = $1 AND estado = 'activo'", 
            [usuario_id]
        );

        if (carritoRes.rows.length === 0) {
            return res.status(404).json({ message: "No tienes un carrito activo" });
        }

        const carrito_id = carritoRes.rows[0].id;

        // 2. Borrar todos los items y mostrar sus nombres 
        const query = `
            WITH items_eliminados AS (
                DELETE FROM items_carrito
                WHERE carrito_id = $1
                RETURNING producto_id, cantidad
            )
            SELECT p.nombre, i.cantidad
            FROM items_eliminados i
            JOIN productos p ON i.producto_id = p.id;
        `;

        const result = await pool.query(query, [carrito_id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "El carrito ya estaba vacío" });
        }

        res.json({ 
            message: "Carrito vaciado correctamente",
            items_eliminados: result.rows 
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ error: error.message });
    }
};