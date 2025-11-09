const CartManagerMongo = require('../dao/CartManagerMongo.js');
const ProductManagerMongo = require('../dao/ProductManagerMongo.js');

const Router=require('express').Router;
const router=Router()

const cm = new CartManagerMongo();
const pm = new ProductManagerMongo(); 

router.get("/:cid", async (req, res)=>{
  try {
    const cid = req.params.cid;

    // Validar que el ID sea válido
    if (!cid) {
      return res.status(400).json({
        error: "ID de carrito inválido",
        message: "El ID del carrito debe ser válido"
      });
    }

    const carrito = await cm.getCartByCid(cid);

    if (!carrito || typeof carrito === "string") {
      return res.status(404).json({
        error: "Carrito no encontrado",
        message: `No se encontró un carrito con ID ${cid}`
        
      });
    }

    res.json({
      success: true,
      message: "Carrito encontrado exitosamente",
      data: carrito
    });
  } catch (error) {
    res.status(500).json({
      error: "Error interno del servidor",
      message: "No se pudo obtener el carrito",
      details: error.message
    });
  }
})


router.post("/", async (req, res)=>{
  try {
    // Crear un nuevo carrito
     const prod = req.body;
     

     if (!prod || Object.keys(prod).length === 0) {
            return res.status(400).json({
                error: "Datos de producto faltantes",
                message: "Se requieren los datos del producto en el body de la petición"
            });
        }
       
        if (!Array.isArray(prod) || prod.length === 0) {
            return res.status(400).json({
                error: "Campos faltantes",
                message: `Debe agregar al menos un producto`
            });
        }

        const result = await cm.addCarrito(prod)
    
    if (!result || typeof result === "string") {
      return res.status(409).json({
        error: "Error al crear carrito",
        message: result || "No se pudo crear el carrito"
      });
    }
    
    res.status(201).json({
      success: true,
      message: "Carrito creado exitosamente",
      data: result
    });

  } catch (error) {
    res.status(500).json({
      error: "Error interno del servidor",
      message: "No se pudo crear el carrito",
      details: error.message
    });
  }
})

router.post("/:cid/product/:pid", async (req, res)=>{
  try {
    const cid = req.params.cid;
    const pid = req.params.pid;
    const quantity = req.body.quantity || 1; // Cantidad por defecto es 1

    // Validar que los IDs sean válidos
    if (!cid) {
      return res.status(400).json({
        error: "ID de carrito inválido",
        message: "El ID del carrito debe ser válido"
      });
    }

    if (!pid) {
      return res.status(400).json({
        error: "ID de producto inválido",
        message: "El ID del producto debe ser válido"
      });
    }

    // Validar cantidad
    if (quantity < 1 || !Number.isInteger(quantity)) {
      return res.status(400).json({
        error: "Cantidad inválida",
        message: "La cantidad debe ser un número entero mayor a 0"
      });
    }

    // Verificar que el carrito existe
    const cart = await cm.getCartByCid(cid);

    if (!cart || typeof cart === "string") {
      return res.status(404).json({
        error: "Carrito no encontrado",
        message: `No se encontró un carrito con ID ${cid}`
      });
    }

    // Verificar que el producto existe
    const product = await pm.getProductsById(pid);

    if (!product || product === "not Found") {
      return res.status(404).json({
        error: "Producto no encontrado",
        message: `No se encontró un producto con ID ${pid}`
      });
    }

    // Verificar stock disponible
    if (product.stock < quantity) {
      return res.status(409).json({
        error: "Stock insuficiente",
        message: `No hay suficiente stock. Disponible: ${product.stock}, Solicitado: ${quantity}`
      });
    }

    const result = await cm.addProductos(cid, pid);

    if (!result || typeof result === "string") {
      return res.status(409).json({
        error: "Error al agregar producto al carrito",
        message: result || "No se pudo agregar el producto al carrito"
      });
    }

    res.json({
      success: true,
      message: "Producto agregado al carrito exitosamente",
      data: {
        cartId: cid,
        productId: pid,
        quantity: quantity,
        product: product
      }
    });
  } catch (error) {
    res.status(500).json({
      error: "Error interno del servidor",
      message: "No se pudo agregar el producto al carrito",
      details: error.message
    });
  }
})

module.exports=router