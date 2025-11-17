const express=require('express');
const mongoose=require('mongoose');
const {engine}=require("express-handlebars")
const productRouter=require("./router/productRouter")
const cartRouter=require("./router/cartRouter")
const ProductManagerMongo=require("./dao/ProductManagerMongo")
const {createServer}=require("http")
const {Server}=require("socket.io");

const PORT=8080;
const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'ecommerce';

// Helper para convertir documentos de MongoDB a objetos planos
const toPlainObject = (doc) => {
    if (Array.isArray(doc)) {
        return doc.map(d => d.toObject ? d.toObject() : d);
    }
    return doc && doc.toObject ? doc.toObject() : doc;
};

const app=express();
const httpServer=createServer(app)
const io=new Server(httpServer)

app.use(express.json());
app.use(express.urlencoded({extended:true}));

// Conectar a MongoDB
const connectDB = async () => {
    try {
        await mongoose.connect(MONGO_URL, {
            dbName: DB_NAME
        });
        console.log(`DB online en ${MONGO_URL}/${DB_NAME}...!!!`);
    } catch (error) {
        console.log(`Error al conectar a db: ${error.message}`);
        process.exit(1);
    }
};

connectDB();

app.engine("hbs", engine({extname:"hbs", }))
app.set("view engine", "hbs")
app.set("views", "./src/views")

app.use(express.static('public'))

const pm = new ProductManagerMongo();

app.use('/api/products', productRouter)
app.use('/api/carts', cartRouter)

app.get('/', async (req, res) => {
    try {
        const products = await pm.getProducts();
        res.render('home', { products: toPlainObject(products) || [], nombre: 'Usuario' });
    } catch (error) {
        console.error('Error al obtener productos:', error);
        res.render('home', { products: [], nombre: 'Usuario' });
    }
});

app.get('/realtimeproducts', async (req, res)=>{
    try {
        const products = await pm.getProducts();
        res.render('realTimeProducts', { products: toPlainObject(products) || [] });
    } catch (error) {
        console.error('Error al obtener productos:', error);
        res.render('realTimeProducts', { products: [] });
    }
})

app.get('/cart', async (req, res) => {
    try {
        const products = await pm.getProducts();
        res.render('cart', { products: toPlainObject(products) || [] });
    } catch (error) {
        console.error('Error al obtener productos:', error);
        res.render('cart', { products: [] });
    }
})

// WebSocket connection
io.on('connection', async (socket) => {
    console.log('Cliente conectado');
    
    // Emitir lista inicial de productos
    try {
        const products = await pm.getProducts();
        socket.emit('products', toPlainObject(products));
    } catch (error) {
        console.error('Error al obtener productos:', error);
        socket.emit('products', []);
    }
    
    // Escuchar evento de creación de producto
    socket.on('newProduct', async (productData) => {
        try {
            const result = await pm.addProducto(productData);
            if (result && typeof result !== "string") {
                // Emitir a todos los clientes la nueva lista de productos
                const products = await pm.getProducts();
                io.emit('products', toPlainObject(products));
                socket.emit('productAdded', { success: true, message: 'Producto agregado exitosamente' });
            } else {
                socket.emit('productAdded', { success: false, message: result || 'Error al agregar producto' });
            }
        } catch (error) {
            socket.emit('productAdded', { success: false, message: error.message });
        }
    });
    
    // Escuchar evento de eliminación de producto
    socket.on('deleteProduct', async (productId) => {
        try {
            const result = await pm.eliminarElemento(productId);
            if (result && typeof result !== "string") {
                const products = await pm.getProducts();
                io.emit('products', toPlainObject(products));
                socket.emit('productDeleted', { success: true, message: 'Producto eliminado exitosamente' });
            } else {
                socket.emit('productDeleted', { success: false, message: result || 'Error al eliminar producto' });
            }
        } catch (error) {
            socket.emit('productDeleted', { success: false, message: error.message });
        }
    });
    
    socket.on('disconnect', () => {
        console.log('Cliente desconectado');
    });
});


httpServer.listen(PORT,()=>{
    console.log(`Server escuchando en puerto ${PORT}`);
});

module.exports={server: httpServer, io}