const mongoose = require('mongoose');
const Product = require('../src/dao/models/productModelo');

const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'ecommerce';

const products = [
    {
        title: "Laptop HP Pavilion",
        description: "Laptop HP Pavilion 15.6 pulgadas, Intel Core i5, 8GB RAM, 256GB SSD",
        code: "LAP001",
        price: 899.99,
        status: true,
        stock: 15,
        category: "Tecnologia",
        thumbnails: ["https://via.placeholder.com/300x300?text=Laptop+HP"]
    },
    {
        title: "Mouse Inalámbrico Logitech",
        description: "Mouse inalámbrico Logitech M705 con batería de larga duración",
        code: "MOU001",
        price: 49.99,
        status: true,
        stock: 50,
        category: "Accesorios",
        thumbnails: ["https://via.placeholder.com/300x300?text=Mouse+Logitech"]
    },
    {
        title: "Zapatillas Nike Air Max",
        description: "Zapatillas deportivas Nike Air Max 270 para running",
        code: "ZAP001",
        price: 129.99,
        status: true,
        stock: 30,
        category: "Calzado",
        thumbnails: ["https://via.placeholder.com/300x300?text=Zapatillas+Nike"]
    },
    {
        title: "Camiseta Deportiva Adidas",
        description: "Camiseta deportiva Adidas de algodón transpirable",
        code: "CAM001",
        price: 39.99,
        status: true,
        stock: 45,
        category: "Ropa Deportiva",
        thumbnails: ["https://via.placeholder.com/300x300?text=Camiseta+Adidas"]
    },
    {
        title: "Smartphone Samsung Galaxy",
        description: "Smartphone Samsung Galaxy A54 5G, 128GB, 6GB RAM",
        code: "CEL001",
        price: 449.99,
        status: true,
        stock: 20,
        category: "Tecnologia",
        thumbnails: ["https://via.placeholder.com/300x300?text=Samsung+Galaxy"]
    },
    {
        title: "Teclado Mecánico RGB",
        description: "Teclado mecánico gaming con iluminación RGB, switches azules",
        code: "TEC001",
        price: 79.99,
        status: true,
        stock: 25,
        category: "Accesorios",
        thumbnails: ["https://via.placeholder.com/300x300?text=Teclado+Mecanico"]
    },
    {
        title: "Botines de Fútbol Puma",
        description: "Botines de fútbol Puma Future Z para terreno firme",
        code: "BOT001",
        price: 89.99,
        status: true,
        stock: 18,
        category: "Calzado",
        thumbnails: ["https://via.placeholder.com/300x300?text=Botines+Puma"]
    },
    {
        title: "Pantalón Deportivo Nike",
        description: "Pantalón deportivo Nike Dri-FIT para entrenamiento",
        code: "PAN001",
        price: 59.99,
        status: true,
        stock: 35,
        category: "Ropa Deportiva",
        thumbnails: ["https://via.placeholder.com/300x300?text=Pantalon+Nike"]
    },
    {
        title: "Tablet iPad Air",
        description: "Tablet Apple iPad Air 10.9 pulgadas, 64GB, Wi-Fi",
        code: "TAB001",
        price: 599.99,
        status: true,
        stock: 12,
        category: "Tecnologia",
        thumbnails: ["https://via.placeholder.com/300x300?text=iPad+Air"]
    },
    {
        title: "Auriculares Bluetooth Sony",
        description: "Auriculares inalámbricos Sony WH-1000XM4 con cancelación de ruido",
        code: "AUR001",
        price: 349.99,
        status: true,
        stock: 22,
        category: "Accesorios",
        thumbnails: ["https://via.placeholder.com/300x300?text=Auriculares+Sony"]
    }
];

async function seedProducts() {
    try {
        // Conectar a MongoDB
        await mongoose.connect(MONGO_URL, {
            dbName: DB_NAME
        });
        console.log('Conectado a MongoDB...');

        // Verificar si ya existen productos
        const existingProducts = await Product.countDocuments();
        if (existingProducts > 0) {
            console.log(`Ya existen ${existingProducts} productos en la base de datos.`);
            console.log('Para insertar productos nuevamente, primero elimina los existentes.');
            process.exit(0);
        }

        // Insertar productos
        const result = await Product.insertMany(products);
        console.log(`✅ Se insertaron ${result.length} productos exitosamente:`);
        
        result.forEach((product, index) => {
            console.log(`${index + 1}. ${product.title} - $${product.price}`);
        });

        process.exit(0);
    } catch (error) {
        console.error('❌ Error al insertar productos:', error.message);
        process.exit(1);
    }
}

seedProducts();

