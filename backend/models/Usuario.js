const mongoose = require('mongoose');

const usuarioSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true
    },
    celular: {
    type: String,
    required: true
},
    rol: {
        type: String,
        default: 'cliente'
    }
});

module.exports = mongoose.model('Usuario', usuarioSchema);