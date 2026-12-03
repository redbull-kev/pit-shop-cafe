const express = require('express');
const router = express.Router();

const Pedido = require('../models/Pedido');
const Producto = require('../models/Producto');
const verificarToken = require('../middleware/auth');

router.use(verificarToken);

// Obtener todos los pedidos
router.get('/', async (req, res) => {
    try {
        const pedidos = await Pedido.find().populate('usuarioId', 'nombre correo');
        res.json(pedidos);
    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al obtener los pedidos',
            error: error.message
        });
    }
});

// Obtener pedido por ID
router.get('/:id', async (req, res) => {
    try {
        const pedido = await Pedido.findById(req.params.id);

        if (!pedido) {
            return res.status(404).json({
                mensaje: 'Pedido no encontrado'
            });
        }

        res.json(pedido);

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al buscar el pedido',
            error: error.message
        });
    }
});

// Crear pedido
router.post('/', async (req, res) => {

    try {

        const { usuarioId, productos, total, estado } = req.body;

        if (!productos || productos.length === 0) {
            return res.status(400).json({
                mensaje: 'El pedido debe contener al menos un producto'
            });
        }

        // Verificar y descontar stock
        for (const productoPedido of productos) {

            const producto = await Producto.findById(
                productoPedido.productoId
            );

            if (!producto) {
                return res.status(404).json({
                    mensaje: `Producto no encontrado`
                });
            }

            if (productoPedido.cantidad > producto.stock) {
                return res.status(400).json({
                    mensaje: `Stock insuficiente. Solo hay ${producto.stock} unidades disponibles de ${producto.nombre}.`
                });
            }

        }

        // Descontar stock
        for (const productoPedido of productos) {

            const producto = await Producto.findById(
                productoPedido.productoId
            );

            producto.stock -= productoPedido.cantidad;

            await producto.save();

        }

        // Crear pedido
        const nuevoPedido = new Pedido({
            usuarioId,
            productos,
            total,
            estado
        });

        const pedidoGuardado = await nuevoPedido.save();

        res.status(201).json(pedidoGuardado);

    } catch (error) {

        res.status(400).json({
            mensaje: 'Error al crear el pedido',
            error: error.message
        });

    }

});

// Actualizar pedido
router.put('/:id', async (req, res) => {
    try {
        const pedidoActualizado = await Pedido.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        if (!pedidoActualizado) {
            return res.status(404).json({
                mensaje: 'Pedido no encontrado'
            });
        }

        res.json(pedidoActualizado);

    } catch (error) {
        res.status(400).json({
            mensaje: 'Error al actualizar el pedido',
            error: error.message
        });
    }
});

// Eliminar pedido
router.delete('/:id', async (req, res) => {
    try {
        const pedidoEliminado = await Pedido.findByIdAndDelete(req.params.id);

        if (!pedidoEliminado) {
            return res.status(404).json({
                mensaje: 'Pedido no encontrado'
            });
        }

        res.json({
            mensaje: 'Pedido eliminado correctamente'
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al eliminar el pedido',
            error: error.message
        });
    }
});

module.exports = router;