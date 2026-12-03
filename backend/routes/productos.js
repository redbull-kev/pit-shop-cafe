const express = require('express');
const router = express.Router();

const Producto = require('../models/Producto');
const verificarToken = require('../middleware/auth');

router.use(verificarToken);

// GET - Obtener todos los productos
router.get('/', async (req, res) => {
    try {
        const productos = await Producto.find();
        res.json(productos);
    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al obtener los productos',
            error: error.message
        });
    }
});

// GET - Obtener un producto por ID
router.get('/:id', async (req, res) => {
    try {
        const producto = await Producto.findById(req.params.id);

        if (!producto) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            });
        }

        res.json(producto);

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al buscar el producto',
            error: error.message
        });
    }
});

// POST - Crear un producto
router.post('/', async (req, res) => {
    try {
        const { nombre, categoria, precio, stock } = req.body;

        if (!nombre || !categoria || precio === undefined || stock === undefined) {
            return res.status(400).json({
                mensaje: 'Todos los campos son obligatorios'
            });
        }

        if (precio < 0 || stock < 0) {
            return res.status(400).json({
                mensaje: 'El precio y el stock no pueden ser negativos'
            });
        }

        const producto = new Producto({
            nombre,
            categoria,
            precio,
            stock
        });

        const productoGuardado = await producto.save();

        res.status(201).json(productoGuardado);

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al crear el producto',
            error: error.message
        });
    }
});

// PUT - Actualizar un producto
router.put('/:id', async (req, res) => {
    try {
        const { nombre, categoria, precio, stock } = req.body;

        if (precio !== undefined && precio < 0) {
            return res.status(400).json({
                mensaje: 'El precio no puede ser negativo'
            });
        }

        if (stock !== undefined && stock < 0) {
            return res.status(400).json({
                mensaje: 'El stock no puede ser negativo'
            });
        }

        const productoActualizado = await Producto.findByIdAndUpdate(
            req.params.id,
            {
                nombre,
                categoria,
                precio,
                stock
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!productoActualizado) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            });
        }

        res.json(productoActualizado);

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al actualizar el producto',
            error: error.message
        });
    }
});

// DELETE - Eliminar un producto
router.delete('/:id', async (req, res) => {
    try {
        const productoEliminado = await Producto.findByIdAndDelete(
            req.params.id
        );

        if (!productoEliminado) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            });
        }

        res.json({
            mensaje: 'Producto eliminado correctamente',
            producto: productoEliminado
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al eliminar el producto',
            error: error.message
        });
    }
});

module.exports = router;