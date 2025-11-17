const Product = require('./models/productModelo');

class ProductManagerMongo {
    async getProducts() {
        try {
            const products = await Product.find({});
            return products;
        } catch (error) {
            console.error('Error al obtener productos:', error);
            throw error;
        }
    }

    async getProductsPaginated(options = {}) {
        try {
            const {
                page = 1,
                limit = 10,
                sort = null,
                query = {}
            } = options;

            const paginationOptions = {
                page: parseInt(page),
                limit: parseInt(limit),
                sort: sort || { createdAt: -1 }
            };

            const result = await Product.paginate(query, paginationOptions);
            return result;
        } catch (error) {
            console.error('Error al obtener productos paginados:', error);
            throw error;
        }
    }

    async addProducto(producto) {
        try {
            // Validar campos obligatorios
            if (!(producto.title && producto.description && producto.code && producto.price)) {
                return "debe ingresar campos obligatorios";
            }

            // Verificar si el código ya existe
            const existingProduct = await Product.findOne({ code: producto.code });
            if (existingProduct) {
                return "el codigo esta repetido";
            }

            // Crear nuevo producto
            const newProduct = new Product(producto);
            await newProduct.save();
            return newProduct;
        } catch (error) {
            console.error('Error al agregar producto:', error);
            if (error.code === 11000) {
                return "el codigo esta repetido";
            }
            throw error;
        }
    }

    async getProductsById(id) {
        try {
            const product = await Product.findById(id);
            if (!product) {
                return "not Found";
            }
            return product;
        } catch (error) {
            console.error('Error al obtener producto por ID:', error);
            if (error.name === 'CastError') {
                return "not Found";
            }
            throw error;
        }
    }

    async actualizarProducto(id, prod) {
        try {
            const product = await Product.findById(id);
            if (!product) {
                return "Producto no encontrado";
            }

            // Actualizar solo los campos proporcionados
            const { title, description, code, price, status, stock, category, thumbnails } = prod;
            
            if (title) product.title = title;
            if (description) product.description = description;
            if (code) product.code = code;
            if (price !== undefined) product.price = price;
            if (status !== undefined) product.status = status;
            if (stock !== undefined) product.stock = stock;
            if (category) product.category = category;
            if (thumbnails && Array.isArray(thumbnails) && thumbnails.length > 0) {
                product.thumbnails = [...product.thumbnails, ...thumbnails];
            }

            await product.save();
            return product;
        } catch (error) {
            console.error('Error al actualizar producto:', error);
            if (error.name === 'CastError') {
                return "Producto no encontrado";
            }
            if (error.code === 11000) {
                return "el codigo esta repetido";
            }
            throw error;
        }
    }

    async eliminarElemento(pid) {
        try {
            const product = await Product.findByIdAndDelete(pid);
            if (!product) {
                return "No se encontro el producto a eliminar";
            }
            return product;
        } catch (error) {
            console.error('Error al eliminar producto:', error);
            if (error.name === 'CastError') {
                return "No se encontro el producto a eliminar";
            }
            throw error;
        }
    }
}

module.exports = ProductManagerMongo;

