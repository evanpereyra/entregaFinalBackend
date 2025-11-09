const ProductManagerMongo = require('../dao/ProductManagerMongo');
const CartManagerMongo = require('../dao/CartManagerMongo');

// Singleton instances
const productManager = new ProductManagerMongo();
const cartManager = new CartManagerMongo();

module.exports = {
    productManager,
    cartManager
};

