const socket = io();

// Escuchar actualización de productos
socket.on('products', (products) => {
    const productsList = document.getElementById('productsList');
    
    if (products.length === 0) {
        productsList.innerHTML = '<div><p>No hay productos disponibles</p></div>';
        return;
    }
    
    productsList.innerHTML = products.map(product => {
        const productId = product._id || product.id;
        const thumbnail = product.thumbnails && product.thumbnails.length > 0 ? product.thumbnails[0] : (product.thumbnail || '');
        return `
        <div id="product-${productId}">
            <div>
                ${thumbnail ? `<img src="${thumbnail}" alt="${product.title}">` : ''}
                <div>
                    <h6>${product.title}</h6>
                    <p>${product.description}</p>
                    <p><strong>Precio:</strong> $${product.price}</p>
                    <p><strong>Código:</strong> ${product.code}</p>
                    <p><strong>Stock:</strong> ${product.stock}</p>
                    <p><strong>Categoría:</strong> ${product.category}</p>
                    <button onclick="deleteProduct('${productId}')">Eliminar</button>
                </div>
            </div>
        </div>
    `;
    }).join('');
});

// Escuchar respuesta de agregar producto
socket.on('productAdded', (data) => {
    if (data.success) {
        alert(data.message);
        document.getElementById('productForm').reset();
    } else {
        alert('Error: ' + data.message);
    }
});

// Escuchar respuesta de eliminar producto
socket.on('productDeleted', (data) => {
    if (data.success) {
        alert(data.message);
    } else {
        alert('Error: ' + data.message);
    }
});

// Manejar envío del formulario
document.getElementById('productForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
        const thumbnailValue = document.getElementById('thumbnail').value || '';
        const productData = {
            title: document.getElementById('title').value,
            description: document.getElementById('description').value,
            price: parseFloat(document.getElementById('price').value),
            code: document.getElementById('code').value,
            stock: parseInt(document.getElementById('stock').value),
            category: document.getElementById('category').value,
            thumbnails: thumbnailValue ? [thumbnailValue] : [],
            status: document.getElementById('status').checked
        };
    
    socket.emit('newProduct', productData);
});

// Función para eliminar producto
function deleteProduct(productId) {
    if (confirm('¿Está seguro que desea eliminar este producto?')) {
        socket.emit('deleteProduct', productId);
    }
}
