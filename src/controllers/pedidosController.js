const pool = require('../config/db');

// 1 CHECOUT (Comprar lo que hay en el carrito)
exports.checkout = async (req, res) => {
    const usuario_id = req.usuario.id;
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // 1. Obtener items del carrito
        const cartQuery = `
            SELECT c.id as carrito_id, i.producto_id, i.cantidad
            FROM carritos c
            JOIN items_carrito i ON c.id = i.carrito_id
            WHERE c.usuario_id = $1 AND c.estado = 'activo'
        `;
        const cartResult = await client.query(cartQuery, [usuario_id]);

        if (cartResult.rows.length === 0) {
            await client.query('ROLLBACK');
            client.release();
            return res.status(404).json({ message: "Carrito vacío" });
        }

        const items = cartResult.rows;
        const carrito_id = items[0].carrito_id;
        let total = 0;
        const detallesRespuesta = [];

        // 2. CICLO CRÍTICO: Verificar Stock Final y Restar
        for (const item of items) {
            const prodQuery = "SELECT nombre, precio, stock FROM productos WHERE id = $1 FOR UPDATE";
            const prodRes = await client.query(prodQuery, [item.producto_id]);
            const producto = prodRes.rows[0];

            // B. Verificación final de stock
            if (item.cantidad > producto.stock) {
                await client.query('ROLLBACK');
                client.release();
                return res.status(400).json({ 
                    message: `Lo sentimos, el producto '${producto.nombre}' ya no tiene stock suficiente. (Solicitado: ${item.cantidad}, Disponible: ${producto.stock})` 
                });
            }

            // C. Restar Stock Realmente
            await client.query(
                "UPDATE productos SET stock = stock - $1 WHERE id = $2",
                [item.cantidad, item.producto_id]
            );

            // D. Calcular subtotales
            const subtotal = producto.precio * item.cantidad;
            total += subtotal;
            detallesRespuesta.push({
                producto: producto.nombre,
                cantidad: item.cantidad,
                precio: producto.precio,
                subtotal
            });
        }

        // 3. Crear Pedido
        const pedidoRes = await client.query(
            "INSERT INTO pedidos (usuario_id, total) VALUES ($1, $2) RETURNING id, fecha_pedido",
            [usuario_id, total]
        );
        const pedido_id = pedidoRes.rows[0].id;

        // 4. Mover a detalles_pedido
        for (const detalle of detallesRespuesta) {
           
             const itemOriginal = items.find(i => i.cantidad === detalle.cantidad); 
             
             await client.query(
                "INSERT INTO detalles_pedido (pedido_id, producto_id, cantidad, precio_unitario) VALUES ($1, $2, $3, $4)",
                [pedido_id, itemOriginal.producto_id, detalle.cantidad, detalle.precio]
            );
        }

        // 5. Finalizar Carrito
        await client.query("UPDATE carritos SET estado = 'finalizado' WHERE id = $1", [carrito_id]);

        await client.query('COMMIT');

        res.status(201).json({
            message: "Compra exitosa",
            detalle: {
                id_pedido: pedido_id,
                total,
                productos: detallesRespuesta
            }
        });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error(error);
        res.status(500).json({ error: error.message });
    } finally {
        client.release();
    }
};

// 2. VER MIS PEDIDOS (Historial DE CARRITOS CHECKOUT)
exports.misPedidos = async (req, res) => {
    const usuarioId = req.usuario.id;
    try {
        const result = await pool.query(
            'SELECT * FROM pedidos WHERE usuario_id = $1 ORDER BY fecha_pedido DESC',
            [usuarioId]
        );
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};