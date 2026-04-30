const mongoose = require('mongoose');

// 1. Схема характеристик 
const detailSchema = new mongoose.Schema({
    color: String,
    material: String,
    isHandmade: { type: Boolean, default: true }
});

// 2. Модель товара
const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    price: Number,
    details: detailSchema // Встроенная связь (Embedded)
});

// 3. Модель пользователя
const userSchema = new mongoose.Schema({
    username: { type: String, required: true },
    email: String
});

// 4. Модель заказа - REFERENCE
const orderSchema = new mongoose.Schema({
    orderDate: { type: Date, default: Date.now },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, 
    products: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }] 
});

const User = mongoose.model('User', userSchema);
const Product = mongoose.model('Product', productSchema);
const Order = mongoose.model('Order', orderSchema);

module.exports = { User, Product, Order };
