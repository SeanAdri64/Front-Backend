document.addEventListener('DOMContentLoaded', function() {
    const contenedor = document.getElementById('contenidoperfil');
    const usuario = JSON.parse(localStorage.getItem('usuarioActivo'));
    
    if (!usuario) {
        alert('Debes iniciar sesión');
        window.location.href = 'login.html';
        return;
    }

    // Función para cerrar sesión
    function cerrarSesion() {
        const btnLogout = document.getElementById('btncerrarsesion');
        if (btnLogout) {
            btnLogout.addEventListener('click', () => {
                localStorage.removeItem('usuarioActivo');
                window.location.href = 'home.html';
            });
        }
    }

    if (usuario.rol === 'admin') {
        // VISTA ADMIN - CRUD PRODUCTOS CON BACKEND
        contenedor.innerHTML = `
            <header class="header-nav">
                <div class="container-fluid">
                    <nav class="navbar navbar-expand-lg navbar-dark bg-dark-purple shadow-sm">
                        <div class="top-bar d-flex justify-content-between align-items-center">
                            <a class="navbar-brand d-flex justify-content-start" href="#">
                                <img src="images/LogoLetra.png" alt="Letal Cosplay Logo" class="logo-navbar">
                            </a>
                            <div>
                                <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navMenu">
                                    <span class="navbar-toggler-icon"></span>
                                </button>
                            </div>
                        </div>
                        <div class="collapse navbar-collapse justify-content-center" id="navMenu">
                            <ul class="nav-links text-center mt-3 navbar-nav ms-auto">
                                <li class="nav-item"><a class="nav-link" href="home.html">Inicio</a></li>
                                <li class="nav-item"><a class="nav-link" href="about.html">Sobre nosotros</a></li>
                                <li class="nav-item" id="navProductos"><a class="nav-link" href="productos.html">Productos</a></li>
                                <li class="nav-item" id="navPerfil"><a class="nav-link" href="main.html">Perfil</a></li>
                                <li class="nav-item" id="navContactenos"><a class="nav-link" href="contact-us.html">Contáctenos</a></li>
                                <li class="nav-item d-flex align-items-center ms-2">
                                    <span id="saludo">Hola, ${usuario.nombre}</span>
                                </li>
                                <li class="nav-item d-flex align-items-center ms-2">
                                    <button id="btncerrarsesion" style="display: none;">Cerrar sesión</button>
                                </li>
                            </ul>
                        </div>
                    </nav>
                </div>
            </header>

            <div class="container py-4">
                <h1 class="text-center mb-4">Crear productos</h1>
                <div class="card mb-4 shadow">
                    <div class="card-header bg-primary create text-white fw-bold">Crear nueva publicación</div>
                    <div class="card-body">
                        <form id="postForm">
                            <div class="mb-3">
                                <label class="form-label">Nombre producto</label>
                                <input type="text" id="title" class="form-control" maxlength="20" required>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Precio</label>
                                <input type="number" id="cost" class="form-control" required>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Descripción</label>
                                <textarea id="description" class="form-control" rows="3" required></textarea>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Existencias</label>
                                <input type="number" id="stock" class="form-control" required>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Imagen</label>
                                <input type="file" id="image" accept="image/*" class="form-control" required>
                            </div>
                            <button type="submit" class="btn post w-100">Publicar</button>
                        </form>
                    </div>
                </div>

                <div>
                    <h3 class="mb-3">Publicaciones recientes</h3>
                    <div id="feed" class="row g-4"></div>
                </div>
            </div>

            <footer class="mt-auto">
                <!-- Footer existente -->
            </footer>
        `;

        cerrarSesion();
        const btnLogout = document.getElementById('btncerrarsesion');
        const saludo = document.getElementById('saludo');
        if (btnLogout) btnLogout.style.display = 'inline-block';
        if (saludo) saludo.textContent = Hola, $;{usuario.nombre};

        const form = document.getElementById('postForm');
        const feed = document.getElementById('feed');

        // CARGAR PRODUCTOS
        async function mostrarProductos() {
            try {
                const response = await fetch('/productos');
                if (!response.ok) throw new Error('Error al cargar productos');
                const publicaciones = await response.json();
                
                feed.innerHTML = '';
                publicaciones.forEach(pub => {
                    const card = document.createElement('div');
                    card.className = 'col-sm-6 col-lg-4 mt-3';
                    card.innerHTML = `
                        <div class="card shadow h-100">
                            <img src="${pub.imagen || 'placeholder.jpg'}" class="card-img-top" alt="${pub.nombre}">
                            <div class="card-body">
                                <h5>${pub.nombre}</h5>
                                <p class="fw-bold">$${pub.precioCompra.toLocaleString()}</p>
                                <p>${pub.descripcion}</p>
                                <p><strong>Existencias:</strong> ${pub.stock}</p>
                                <button class="btn btn-warning btn-sm editar" data-id="${pub.id}">Editar</button>
                                <button class="btn btn-danger btn-sm eliminar" data-id="${pub.id}">Eliminar</button>
                            </div>
                        </div>
                    `;
                    feed.appendChild(card);
                });

                // EVENT LISTENERS para botones
                feed.querySelectorAll('.editar').forEach(btn => {
                    btn.addEventListener('click', editarProducto);
                });
                feed.querySelectorAll('.eliminar').forEach(btn => {
                    btn.addEventListener('click', eliminarProducto);
                });

            } catch (error) {
                console.error('Error al cargar productos:', error);
                Swal.fire('Error', 'No se pudieron cargar los productos', 'error');
            }
        }

        // CREAR PRODUCTO
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData();
            formData.append('nombre', document.getElementById('title').value);
            formData.append('precioCompra', document.getElementById('cost').value);
            formData.append('descripcion', document.getElementById('description').value);
            formData.append('stock', document.getElementById('stock').value);
            
            const imageFile = document.getElementById('image').files[0];
            if (imageFile) {
                const compressed = await comprimirImagen(imageFile);
                formData.append('imagen', compressed.split(',')[1]); // Base64
            }

            try {
                const response = await fetch('/productos/crear', {
                    method: 'POST',
                    body: formData
                });
                if (!response.ok) throw new Error('Error al crear');
                form.reset();
                mostrarProductos();
                Swal.fire('Éxito', 'Producto creado', 'success');
            } catch (error) {
                console.error('Error:', error);
                Swal.fire('Error', 'No se pudo crear el producto', 'error');
            }
        });

        // EDITAR PRODUCTO
        async function editarProducto(e) {
            const id = e.target.dataset.id;
            const nombre = prompt('Nuevo nombre:', e.target.closest('.card-body').querySelector('h5').textContent);
            if (!nombre) return;
            
            const precio = Number(prompt('Nuevo precio:'));
            const descripcion = prompt('Nueva descripción:');
            const stock = Number(prompt('Nuevo stock:'));

            const data = { nombre, precioCompra: precio, descripcion, stock };

            try {
                const response = await fetch(/productos/$,{id}, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                if (!response.ok) throw new Error('Error al editar');
                mostrarProductos();
                Swal.fire('Éxito', 'Producto actualizado', 'success');
            } catch (error) {
                console.error('Error:', error);
                Swal.fire('Error', 'No se pudo editar', 'error');
            }
        }

        // ELIMINAR PRODUCTO
        async function eliminarProducto(e) {
            const id = e.target.dataset.id;
            if (!confirm('¿Eliminar este producto?')) return;

            try {
                const response = await fetch(/productos/$,{id}, {
                    method: 'DELETE'
                });
                if (!response.ok) throw new Error('Error al eliminar');
                mostrarProductos();
                Swal.fire('Éxito', 'Producto eliminado', 'success');
            } catch (error) {
                console.error('Error:', error);
                Swal.fire('Error', 'No se pudo eliminar', 'error');
            }
        }

        // Cargar inicial
        mostrarProductos();

    } else {
        // VISTA CLIENTE (mantener existente, migrar después)
        // ... código cliente original con localStorage ...
        contenedor.innerHTML = `
            <!-- HTML cliente existente -->
        `;
        // Funciones cliente...
    }
});

// Función comprimir imagen (mantener igual)
function comprimirImagen(file, maxWidth = 600) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.src = e.target.result;
            img.onload = () => {
                const scale = maxWidth / img.width;
                const canvas = document.createElement('canvas');
                canvas.width = maxWidth;
                canvas.height = img.height * scale;
                canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', 0.7));
            };
        };
        reader.readAsDataURL(file);
    });
}