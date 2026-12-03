const express = require('express');
const router = express.Router();

const Usuario = require('../models/Usuario');
const verificarToken = require('../middleware/auth');

router.use(verificarToken);

// GET - Obtener todos los usuarios
router.get('/', async (req, res) => {
    try {
        const usuarios = await Usuario.find();
        res.json(usuarios);
    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al obtener los usuarios',
            error: error.message
        });
    }
});

// GET - Obtener usuario por ID
router.get('/:id', async (req, res) => {
    try {
        const usuario = await Usuario.findById(req.params.id);

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        res.json(usuario);

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al buscar el usuario',
            error: error.message
        });
    }
});

router.post('/', async (req, res) => {
    try {

        const { nombre, celular, rol } = req.body;

        if (!nombre || !celular || !rol) {
            return res.status(400).json({
                mensaje: 'Nombre, celular y rol son obligatorios'
            });
        }

        const usuarioExistente = await Usuario.findOne({ celular });

        if (usuarioExistente) {
            return res.status(400).json({
                mensaje: 'El número de celular ya está registrado'
            });
        }

        const usuario = new Usuario({
            nombre,
            celular,
            rol
        });

        const usuarioGuardado = await usuario.save();

        res.status(201).json(usuarioGuardado);

    } catch (error) {

        console.error('ERROR AL CREAR USUARIO:', error);

        res.status(500).json({
            mensaje: 'Error al crear el usuario',
            error: error.message
        });

    }
});

// PUT - Actualizar usuario
router.put('/:id', async (req, res) => {
    try {

        const { nombre, correo, rol } = req.body;

        const usuarioActualizado = await Usuario.findByIdAndUpdate(
            req.params.id,
            {
                nombre,
                correo,
                rol
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!usuarioActualizado) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        res.json(usuarioActualizado);

    } catch (error) {

        res.status(500).json({
            mensaje: 'Error al actualizar el usuario',
            error: error.message
        });

    }
});

// DELETE - Eliminar usuario
router.delete('/:id', async (req, res) => {
    try {

        const usuarioEliminado = await Usuario.findByIdAndDelete(
            req.params.id
        );

        if (!usuarioEliminado) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        res.json({
            mensaje: 'Usuario eliminado correctamente',
            usuario: usuarioEliminado
        });

    } catch (error) {

        res.status(500).json({
            mensaje: 'Error al eliminar el usuario',
            error: error.message
        });

    }
});

module.exports = router;