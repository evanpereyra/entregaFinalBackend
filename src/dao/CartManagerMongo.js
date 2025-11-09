const mongoose = require('mongoose');
const Cart = require('./models/cartModelo');
const Product = require('./models/productModelo');

class CartManagerMongo {
    async getCart() {
        try {
            const carts = await Cart.find({}).populate('productos.product');
            return carts;
        } catch (error) {
            console.error('Error al obtener carritos:', error);
            throw error;
        }
    }

    async addCarrito(prod) {
        try {
            if (!prod || !Array.isArray(prod) || prod.length === 0) {
                return "No hay producto para este carrito";
            }

            // Validar que los productos existan y convertir a ObjectId
            const productos = [];
            for (const item of prod) {
                let productId;
                let quantity = 1;

                // Manejar diferentes formatos de entrada
                if (typeof item === 'object') {
                    if (item.product) {
                        productId = item.product;
                    } else if (item._id) {
                        productId = item._id;
                    } else if (item.id) {
                        productId = item.id;
                    } else {
                        return "Formato de producto inválido: debe incluir product, _id o id";
                    }
                    quantity = item.quantity || 1;
                } else if (typeof item === 'string' || typeof item === 'number') {
                    productId = item;
                    quantity = 1;
                } else {
                    return "Formato de producto inválido";
                }

                // Verificar si el producto existe usando mongoose.Types.ObjectId.isValid
                if (!mongoose.Types.ObjectId.isValid(productId)) {
                    return `Producto con ID ${productId} tiene formato inválido`;
                }

                const product = await Product.findById(productId);
                if (!product) {
                    return `Producto con ID ${productId} no encontrado`;
                }

                productos.push({
                    product: productId,
                    quantity: quantity
                });
            }

            const carrito = new Cart({ productos });
            await carrito.save();
            return await Cart.findById(carrito._id).populate('productos.product');
        } catch (error) {
            console.error('Error al agregar carrito:', error);
            if (error.name === 'CastError') {
                return "ID de producto inválido";
            }
            throw error;
        }
    }

    async getCartByCid(cid) {
        try {
            const carrito = await Cart.findById(cid).populate('productos.product');
            if (!carrito) {
                return "No existe el cart indicado";
            }
            return carrito;
        } catch (error) {
            console.error('Error al obtener carrito por ID:', error);
            if (error.name === 'CastError') {
                return "No existe el cart indicado";
            }
            throw error;
        }
    }

    async addProductos(cid, pid) {
        try {
            if (!cid || !pid) {
                return "error, valores indefinidos";
            }

            const cart = await Cart.findById(cid);
            if (!cart) {
                return "Carrito no encontrado";
            }

            // Verificar que el producto existe
            const product = await Product.findById(pid);
            if (!product) {
                return "Producto no encontrado";
            }

            // Buscar si el producto ya está en el carrito
            const productIndex = cart.productos.findIndex(
                p => p.product.toString() === pid.toString()
            );

            if (productIndex === -1) {
                // Producto no existe en el carrito, agregarlo
                cart.productos.push({
                    product: pid,
                    quantity: 1
                });
            } else {
                // Producto ya existe, incrementar cantidad
                cart.productos[productIndex].quantity += 1;
            }

            await cart.save();
            return await Cart.findById(cid).populate('productos.product');
        } catch (error) {
            console.error('Error al agregar productos al carrito:', error);
            if (error.name === 'CastError') {
                return "Carrito no encontrado";
            }
            throw error;
        }
    }
}

module.exports = CartManagerMongo;

