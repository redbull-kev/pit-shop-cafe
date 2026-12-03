const express = require('express');
const router = express.Router();

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const Admin = require('../models/Admin');

// LOGIN DEL ADMINISTRADOR
router.post('/login', async (req, res) => {

    try {

        const { correo, password } = req.body;

        // Validar campos
        if (!correo || !password) {
            return res.status(400).json({
                mensaje: 'Correo y contraseña son obligatorios'
            });
        }

        // Buscar administrador
        const admin = await Admin.findOne({ correo });

        if (!admin) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos'
            });
        }

        // Comparar contraseña
        const passwordCorrecta = await bcrypt.compare(
            password,
            admin.password
        );

        if (!passwordCorrecta) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos'
            });
        }

        // Crear token
        const token = jwt.sign(
            {
                id: admin._id,
                correo: admin.correo
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '2h'
            }
        );

        res.json({
            mensaje: 'Inicio de sesión correcto',
            token,
            admin: {
                id: admin._id,
                nombre: admin.nombre,
                correo: admin.correo
            }
        });

    } catch (error) {

        res.status(500).json({
            mensaje: 'Error al iniciar sesión',
            error: error.message
        });

    }

});

module.exports = router;