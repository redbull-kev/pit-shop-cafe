const API = 'https://pit-shop-cafe.onrender.com/api';

async function fetchConToken(url, opciones = {}) {

    const token = localStorage.getItem('token');

    opciones.headers = {
        ...(opciones.headers || {}),
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    };

    return fetch(url, opciones);
}

// Mostrar una sección
    function mostrarSeccion(seccion) {

    document.getElementById('productos').classList.add('oculto');
    document.getElementById('usuarios').classList.add('oculto');
    document.getElementById('pedidos').classList.add('oculto');

    document.getElementById(seccion).classList.remove('oculto');

    if (seccion === 'productos') {  
        cargarProductos();
    }

    if (seccion === 'usuarios') {
        cargarUsuarios();
    }

    if (seccion === 'pedidos') {
    cargarPedidos();
    cargarUsuariosPedido();
    cargarProductosPedido();
}
}

async function cargarDashboard() {

    try {

        const respuestaProductos = await fetchConToken(`${API}/productos`);
        const productos = await respuestaProductos.json();

        const respuestaUsuarios = await fetchConToken(`${API}/usuarios`);
        const usuarios = await respuestaUsuarios.json();

        const respuestaPedidos = await fetchConToken(`${API}/pedidos`);
        const pedidos = await respuestaPedidos.json();

        document.getElementById('totalProductos').textContent =
            productos.length;

        document.getElementById('totalUsuarios').textContent =
            usuarios.length;

        document.getElementById('totalPedidos').textContent =
            pedidos.length;

        let ventas = 0;

        pedidos.forEach(pedido => {
            ventas += Number(pedido.total) || 0;
        });

        document.getElementById('totalVentas').textContent =
            `$${ventas.toFixed(2)}`;

            let pendientes = 0;
let preparando = 0;
let entregados = 0;

pedidos.forEach(pedido => {

    if (pedido.estado === 'pendiente') {
        pendientes++;
    }

    if (pedido.estado === 'preparando') {
        preparando++;
    }

    if (pedido.estado === 'entregado') {
        entregados++;
    }

});

document.getElementById('pedidosPendientes').textContent = pendientes;
document.getElementById('pedidosPreparando').textContent = preparando;
document.getElementById('pedidosEntregados').textContent = entregados;

    } catch (error) {

        console.error('Error al cargar dashboard:', error);

    }
}

// Cargar productos organizados por categoría
async function cargarProductos() {

    try {

        const respuesta = await fetchConToken(`${API}/productos`);
        const productos = await respuesta.json();

        const lista = document.getElementById('listaProductos');

        lista.innerHTML = '';

        if (productos.length === 0) {
            lista.innerHTML = '<p>No hay productos registrados.</p>';
            return;
        }

        const categorias = [
            {
                nombre: 'Bebidas calientes',
                icono: '☕'
            },
            {
                nombre: 'Bebidas frías',
                icono: '🧊'
            },
            {
                nombre: 'Postres',
                icono: '🍰'
            },
            {
                nombre: 'Salados',
                icono: '🥪'
            }
        ];

        categorias.forEach(categoria => {

            const productosCategoria = productos.filter(
                producto => producto.categoria === categoria.nombre
            );

            lista.innerHTML += `
                <div class="categoria-productos">

                    <div class="titulo-categoria">
                        <span>${categoria.icono}</span>
                        <div>
                            <h3>${categoria.nombre}</h3>
                            <p>${productosCategoria.length} producto(s)</p>
                        </div>
                    </div>

                    <div class="productos-grid">

                        ${
                            productosCategoria.length === 0

                            ? `
                                <p class="sin-productos">
                                    No hay productos en esta categoría.
                                </p>
                            `

                            : productosCategoria.map(producto => {

                                const stockTexto =
                                    producto.stock === 0
                                    ? '🔴 SIN STOCK'
                                    : `📦 Stock: ${producto.stock}`;

                                return `
                                    <div class="producto">

                                        <h3>${producto.nombre}</h3>

                                        <span class="categoria">
                                            ${producto.categoria}
                                        </span>

                                        <p class="precio-producto">
                                            $${Number(producto.precio).toFixed(2)}
                                        </p>

                                        <p class="${producto.stock === 0 ? 'sin-stock' : 'stock'}">
                                            ${stockTexto}
                                        </p>

                                        <div class="acciones-producto">

                                            <button onclick="editarProducto('${producto._id}')">
                                                ✏️ Editar
                                            </button>

                                            <button onclick="eliminarProducto('${producto._id}')">
                                                🗑️ Eliminar
                                            </button>

                                        </div>

                                    </div>
                                `;

                            }).join('')
                        }

                    </div>

                </div>
            `;

        });

    } catch (error) {

        document.getElementById('listaProductos').innerHTML =
            '<p>Error al conectar con el servidor.</p>';

        console.error(error);

    }
}

// Agregar usuario
async function agregarUsuario() {

    const nombre = document.getElementById('nombreUsuario').value;
    const celular = document.getElementById('celularUsuario').value;
    const rol = document.getElementById('rolUsuario').value;

    if (!nombre || !celular || !rol) {
        alert('Completa todos los campos');
        return;
    }

    try {

        const respuesta = await fetchConToken(`${API}/usuarios`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nombre: nombre,
                celular: celular,
                rol: rol
            })
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            alert(datos.mensaje || 'Error al agregar usuario');
            return;
        }

        alert('Usuario agregado correctamente');

        // Limpiar campos
        document.getElementById('nombreUsuario').value = '';
        document.getElementById('celularUsuario').value = '';
        document.getElementById('rolUsuario').value = 'cliente';

        // Actualizar lista y dashboard
        cargarUsuarios();
        cargarDashboard();

    } catch (error) {

        console.error(error);
        alert('Error al conectar con el servidor');

    }
}

// Cargar usuarios
async function cargarUsuarios() {

    try {

        const respuesta = await fetchConToken(`${API}/usuarios`);
        const usuarios = await respuesta.json();

        const lista = document.getElementById('listaUsuarios');

        lista.innerHTML = '';

        usuarios.forEach(usuario => {

            lista.innerHTML += `
                <div class="producto">

                    <h3>${usuario.nombre}</h3>

                    <p>Celular: ${usuario.celular}</p>
                    <p>Rol: ${usuario.rol}</p>

                    <button onclick="editarUsuario('${usuario._id}')">
                        Editar
                    </button>

                    <button onclick="eliminarUsuario('${usuario._id}')">
                        Eliminar
                    </button>

                </div>
            `;

        });

    } catch (error) {

        console.error(error);

        document.getElementById('listaUsuarios').innerHTML =
            '<p>Error al conectar con el servidor.</p>';

    }
}

// Editar usuario
async function editarUsuario(id) {

    const nombre = prompt('Nuevo nombre:');

    if (nombre === null || nombre.trim() === '') {
        alert('Ingresa un nombre válido');
        return;
    }

    const celular = prompt('Nuevo número de celular:');

    if (celular === null || celular.trim() === '') {
        alert('Ingresa un número de celular válido');
        return;
    }

    const rol = prompt(
        'Nuevo rol:\n\n' +
        '1. Cliente\n' +
        '2. Administrador'
    );

    if (rol === null) {
        return;
    }

    let nuevoRol;

    if (rol === '1') {
        nuevoRol = 'cliente';
    } else if (rol === '2') {
        nuevoRol = 'admin';
    } else {
        alert('Selecciona 1 para Cliente o 2 para Administrador');
        return;
    }

    try {

        const respuesta = await fetchConToken(`${API}/usuarios/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nombre: nombre,
                celular: celular,
                rol: nuevoRol
            })
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            alert(datos.mensaje || 'Error al actualizar usuario');
            return;
        }

        alert('Usuario actualizado correctamente');

        cargarUsuarios();
        cargarDashboard();

    } catch (error) {

        console.error(error);
        alert('Error al conectar con el servidor');

    }
}


// Eliminar usuario
async function eliminarUsuario(id) {

    const confirmar = confirm(
        '¿Seguro que quieres eliminar este usuario?'
    );

    if (!confirmar) {
        return;
    }

    try {

        const respuesta = await fetchConToken(`${API}/usuarios/${id}`, {
            method: 'DELETE'
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            alert(datos.mensaje || 'Error al eliminar usuario');
            return;
        }

        alert('Usuario eliminado correctamente');

        cargarUsuarios();
        cargarDashboard();

    } catch (error) {

        console.error(error);
        alert('Error al conectar con el servidor');

    }
}

// Agregar pedido
async function agregarPedido() {

    const usuarioId = document.getElementById('usuarioIdPedido').value;
    const productoId = document.getElementById('productoIdPedido').value;
    const cantidad = Number(document.getElementById('cantidadPedido').value);

    if (!usuarioId || !productoId || !cantidad || cantidad < 1) {
        alert('Selecciona un usuario, un producto y una cantidad válida');
        return;
    }

    const selectProducto = document.getElementById('productoIdPedido');
    const opcionProducto = selectProducto.options[selectProducto.selectedIndex];

    const nombre = opcionProducto.text.split(' - $')[0];
    const precio = Number(opcionProducto.dataset.precio);

    const total = cantidad * precio;

    try {

        const respuesta = await fetchConToken(`${API}/pedidos`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                usuarioId: usuarioId,

                productos: [
                    {
                        productoId: productoId,
                        nombre: nombre,
                        cantidad: cantidad,
                        precio: precio
                    }
                ],

                total: total,
                estado: 'pendiente'
            })
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            console.error('Error del servidor:', datos);
            alert(datos.mensaje || 'Error al crear pedido');
            return;
        }

        alert('Pedido creado correctamente');

        document.getElementById('usuarioIdPedido').value = '';
        document.getElementById('productoIdPedido').value = '';
        document.getElementById('cantidadPedido').value = 1;

        cargarPedidos();
        cargarDashboard();

    } catch (error) {

        console.error('Error:', error);

        alert('Error al conectar con el servidor');
    }
}

// Cargar usuarios en el formulario de pedidos
async function cargarUsuariosPedido() {

    try {

        const respuesta = await fetchConToken(`${API}/usuarios`);
        const usuarios = await respuesta.json();     

        const select = document.getElementById('usuarioIdPedido');

        select.innerHTML = '<option value="">Selecciona un usuario</option>';

        usuarios.forEach(usuario => {

            select.innerHTML += `
                <option value="${usuario._id}">
                    ${usuario.nombre}
                </option>
            `;

        });

    } catch (error) {

        console.error(error);

    }
}


// Cargar productos en el formulario de pedidos
async function cargarProductosPedido() {

    try {

        const respuesta = await fetchConToken(`${API}/productos`);
        const productos = await respuesta.json();

        const select = document.getElementById('productoIdPedido');

        select.innerHTML = '<option value="">Selecciona un producto</option>';

        productos.forEach(producto => {

            if (producto.stock === 0) {

                select.innerHTML += `
                    <option value="${producto._id}" disabled>
                        ${producto.nombre} - $${producto.precio} - SIN STOCK
                    </option>
                `;

            } else {

                select.innerHTML += `
                    <option value="${producto._id}" data-precio="${producto.precio}">
                        ${producto.nombre} - $${producto.precio} - Stock: ${producto.stock}
                    </option>
                `;

            }

        });

    } catch (error) {

        console.error(error);

    }
}

// Cargar pedidos
async function cargarPedidos() {

    try {

        const respuesta = await fetchConToken(`${API}/pedidos`);
        const pedidos = await respuesta.json();

        const lista = document.getElementById('listaPedidos');

        lista.innerHTML = '';

        pedidos.forEach(pedido => {

            lista.innerHTML += `
                <div class="producto">

                    <h3>🛒 Pedido #${pedido._id}</h3>

                    <p><strong>Total:</strong> $${Number(pedido.total).toFixed(2)}</p>

                   <p>
                   <strong>Estado:</strong>
                   <span class="estado estado-${pedido.estado}">
    ${
        pedido.estado === 'pendiente' ? '🟡 Pendiente' :
        pedido.estado === 'preparando' ? '🔵 Preparando' :
        pedido.estado === 'entregado' ? '🟢 Entregado' :
        pedido.estado === 'cancelado' ? '🔴 Cancelado' :
        pedido.estado
    }
</span>
                 </p>

                    <p><strong>Fecha:</strong> ${new Date(pedido.fecha).toLocaleString()}</p>

                    <p>
    <strong>Usuario:</strong>
    ${pedido.usuarioId?.nombre || 'Usuario no disponible'}
</p>

<p>
    <strong>Producto:</strong>
    ${pedido.productos?.[0]?.nombre || 'Producto no disponible'}
</p>

<p>
    <strong>Cantidad:</strong>
    ${pedido.productos?.[0]?.cantidad || 0}
</p>
                    
                    <button onclick="cambiarEstadoPedido('${pedido._id}', 'pendiente')">
    🟡 Pendiente
</button>

<button onclick="cambiarEstadoPedido('${pedido._id}', 'preparando')">
    🔵 Preparando
</button>

<button onclick="cambiarEstadoPedido('${pedido._id}', 'entregado')">
    🟢 Entregado
</button>

<button onclick="cambiarEstadoPedido('${pedido._id}', 'cancelado')">
    🔴 Cancelar
</button>

<button onclick="eliminarPedido('${pedido._id}')">
    🗑️ Borrar
</button>

                </div>
            `;

        });

    } catch (error) {

        console.error('Error al cargar pedidos:', error);

    }
}

// Cambiar estado del pedido
async function cambiarEstadoPedido(id, nuevoEstado) {

    try {

        const respuesta = await fetchConToken(`${API}/pedidos/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                estado: nuevoEstado
            })
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            alert(datos.mensaje || 'Error al cambiar el estado');
            return;
        }

        alert(`Pedido marcado como ${nuevoEstado}`);

        cargarPedidos();
        cargarDashboard();

    } catch (error) {

        console.error('Error al cambiar estado:', error);

        alert('Error al conectar con el servidor');

    }
}

// Eliminar pedido
async function eliminarPedido(id) {

    const confirmar = confirm('¿Seguro que quieres eliminar este pedido?');

    if (!confirmar) {
        return;
    }

    try {

        const respuesta = await fetchConToken(`${API}/pedidos/${id}`, {
            method: 'DELETE'
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            alert(datos.mensaje || 'Error al eliminar el pedido');
            return;
        }

        alert('Pedido eliminado correctamente');

        cargarPedidos();
        cargarDashboard();

    } catch (error) {

        console.error('Error al eliminar pedido:', error);

        alert('Error al conectar con el servidor');
    }
}

// Editar pedido
async function editarPedido(id) {

    const nuevoEstado = prompt(
        'Selecciona el nuevo estado:\n\n' +
        '1. pendiente\n' +
        '2. preparando\n' +
        '3. entregado\n\n' +
        'Escribe 1, 2 o 3:'
    );

    if (!nuevoEstado) {
        return;
    }

    let estado;

    if (nuevoEstado === '1') {
        estado = 'pendiente';
    } else if (nuevoEstado === '2') {
        estado = 'preparando';
    } else if (nuevoEstado === '3') {
        estado = 'entregado';
    } else {
        alert('Opción no válida');
        return;
    }

    try {

        const respuesta = await fetchConToken(`${API}/pedidos/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                estado: estado
            })
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            alert(datos.mensaje || 'Error al editar el pedido');
            return;
        }

        alert('Pedido actualizado correctamente');

        cargarPedidos();

    } catch (error) {

        console.error('Error al editar pedido:', error);

        alert('Error al conectar con el servidor');
    }
}

// Agregar producto
async function agregarProducto() {

    const nombre = document.getElementById('nombreProducto').value;
    const categoria = document.getElementById('categoriaProducto').value;
    const precio = document.getElementById('precioProducto').value;
    const stock = document.getElementById('stockProducto').value;

    if (!nombre || !categoria || !precio || !stock) {
        alert('Completa todos los campos');
        return;
    }

    try {

        const respuesta = await fetchConToken(`${API}/productos`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nombre: nombre,
                categoria: categoria,
                precio: Number(precio),
                stock: Number(stock)
            })
        });

        const producto = await respuesta.json();

        if (!respuesta.ok) {
            alert(producto.mensaje || 'Error al agregar producto');
            return;
        }

        alert('Producto agregado correctamente');

        // Limpiar campos
        document.getElementById('nombreProducto').value = '';
        document.getElementById('categoriaProducto').value = '';
        document.getElementById('precioProducto').value = '';
        document.getElementById('stockProducto').value = '';

        // Actualizar lista
        cargarProductos();
        cargarDashboard();

    } catch (error) {

        console.error(error);
        alert('Error al conectar con el servidor');

    }
}

// Editar producto
async function editarProducto(id) {

    const stock = prompt('Nuevo stock:');

    if (stock === null || stock === '' || Number(stock) < 0) {
        alert('Ingresa un stock válido');
        return;
    }

    const categoria = prompt(
        'Nueva categoría:\n\n' +
        '1. Bebidas frías\n' +
        '2. Bebidas calientes\n' +
        '3. Postres\n' +
        '4. Salados'
    );

    if (categoria === null) {
        return;
    }

    const categorias = {
        '1': 'Bebidas Frías',
        '2': 'Bebidas Calientes',
        '3': 'Postres',
        '4': 'Salados'
    };

    if (!categorias[categoria]) {
        alert('Selecciona una categoría válida: 1, 2, 3 o 4');
        return;
    }

    try {

        const respuesta = await fetchConToken(`${API}/productos/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                categoria: categorias[categoria],
                stock: Number(stock)
            })
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            alert(datos.mensaje || 'Error al actualizar');
            return;
        }

        alert('Producto actualizado correctamente');

        cargarProductos();

    } catch (error) {

        console.error(error);
        alert('Error al conectar con el servidor');

    }
}

// Eliminar producto
async function eliminarProducto(id) {

    const confirmar = confirm('¿Seguro que quieres eliminar este producto?');

    if (!confirmar) {
        return;
    }

    try {

        const respuesta = await fetchConToken(`${API}/productos/${id}`, {
    method: 'DELETE'
});

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            alert(datos.mensaje || 'Error al eliminar');
            return;
        }

        alert('Producto eliminado correctamente');

        cargarProductos();

    } catch (error) {

        console.error(error);
        alert('Error al conectar con el servidor');

    }
}

// Cargar productos al iniciar
cargarProductos();
cargarDashboard();
cargarUsuariosPedido();
cargarProductosPedido();

async function iniciarSesion() {

    const correo = document.getElementById('loginCorreo').value;
    const password = document.getElementById('loginPassword').value;
    const mensaje = document.getElementById('mensajeLogin');

    if (!correo || !password) {
        mensaje.textContent = 'Completa todos los campos';
        return;
    }

    try {

        const respuesta = await fetch(`${API}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                correo: correo,
                password: password
            })
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            mensaje.textContent = datos.mensaje || 'Error al iniciar sesión';
            return;
        }

        localStorage.setItem('token', datos.token);
        localStorage.setItem('admin', JSON.stringify(datos.admin));

        document.getElementById('loginContainer').style.display = 'none';
        document.getElementById('app').style.display = 'block';

       console.log('Login correcto, mostrando sistema');

    } catch (error) {

        console.error(error);
        mensaje.textContent = 'No se pudo conectar con el servidor';

    }
}

function cerrarSesion() {

    localStorage.removeItem('token');
    localStorage.removeItem('admin');

    document.getElementById('app').style.display = 'none';
    document.getElementById('loginContainer').style.display = 'flex';

    document.getElementById('loginCorreo').value = '';
    document.getElementById('loginPassword').value = '';

    document.getElementById('mensajeLogin').textContent = '';

    window.history.pushState(null, null, window.location.href);

}

window.onload = function () {

    const token = localStorage.getItem('token');

    if (token) {
        document.getElementById('loginContainer').style.display = 'none';
        document.getElementById('app').style.display = 'block';
    } else {
        document.getElementById('loginContainer').style.display = 'flex';
        document.getElementById('app').style.display = 'none';
    }

};