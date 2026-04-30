const express = require('express');
const mongoose = require('mongoose');
const { User, Product, Order } = require('./models');

const app = express();
app.use(express.json());

// Подключение к базе (убедись, что MongoDB запущен)
mongoose.connect('mongodb://127.0.0.1:27017/birturli_mongoose')
    .then(() => console.log('Подключено к MongoDB! Проверь базу в Compass.'))
    .catch(err => console.error('Ошибка подключения:', err));

// --- ТЕСТОВЫЙ МАРШРУТ (Наполнит базу для проверки) ---
app.get('/seed', async (req, res) => {
    try {
        await User.deleteMany({});
        await Product.deleteMany({});
        await Order.deleteMany({});

        // 1. Создаем пользователя
        const user = await User.create({ username: 'Aiganym', email: 'design@example.com' });

        // 2. Создаем товар (с встроенной связью - Embedded)
        const product = await Product.create({
            name: 'Крипи-свитер',
            price: 18000,
            details: { color: 'Black', material: 'Wool', isHandmade: true }
        });

        // 3. Создаем заказ (связь через ссылку - Reference)
        const order = await Order.create({
            userId: user._id,
            products: [product._id]
        });

        res.send('База наполнена! Теперь проверь /products и /orders');
    } catch (e) {
        res.status(500).send(e.message);
    }
});

// --- МАРШРУТЫ ДЛЯ ТОВАРОВ ---
app.get('/products', async (req, res) => {
    try { res.json(await Product.find()); } catch (e) { res.status(500).send(e.message); }
});

app.patch('/products/:id', async (req, res) => {
    try {
        const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!updated) throw new Error('Товар не найден');
        res.json(updated);
    } catch (e) { res.status(400).json({ error: e.message }); }
});

app.delete('/products/:id', async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id);
        res.json({ message: 'Удалено' });
    } catch (e) { res.status(400).json({ error: e.message }); }
});

// --- МАРШРУТЫ ДЛЯ ЗАКАЗОВ (с Populate) ---
app.get('/orders', async (req, res) => {
    try {
        // .populate вытягивает данные из других коллекций по ID
        const orders = await Order.find().populate('userId').populate('products');
        res.json(orders);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.listen(3000, () => console.log('Сервер: http://localhost:3000'));