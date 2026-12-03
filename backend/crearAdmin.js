const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const Admin = require('./models/Admin');

async function crearAdmin() {

    try {

        await mongoose.connect(process.env.MONGODB_URI);

        console.log('MongoDB conectado');

        const adminExistente = await Admin.findOne({
            correo: 'admin@pitshopcafe.com'
        });

        if (adminExistente) {
            console.log('El administrador ya existe');
            process.exit();
        }

        const passwordEncriptada = await bcrypt.hash(
            'Admin123',
            10
        );

        const admin = new Admin({
            nombre: 'Administrador',
            correo: 'admin@pitshopcafe.com',
            password: passwordEncriptada
        });

        await admin.save();

        console.log('Administrador creado correctamente');
        console.log('Correo: admin@pitshopcafe.com');
        console.log('Contraseña: Admin123');

        process.exit();

    } catch (error) {

        console.error('Error al crear administrador:', error);
        process.exit(1);

    }
}

crearAdmin();