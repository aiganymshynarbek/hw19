const express = require('express');
const mongoose = require('mongoose');
const { User, Product, Order } = require('./models');

const app = express();
app.use(express.json());

mongoose.connect('mongodb://127.0.0.1:27017/birturli_mongoose')
    .then(() => console.log('Подключено к MongoDB! Проверь базу в Compass.'))
    .catch(err => console.error('Ошибка подключения:', err));

app.get('/seed', async (req, res) => {
    try {
        await User.deleteMany({});
        await Product.deleteMany({});
        await Order.deleteMany({});

        const user = await User.create({ username: 'Aiganym', email: 'design@example.com' });

        const product = await Product.create({
            name: 'Крипи-свитер',
            price: 18000,
            details: { color: 'Black', material: 'Wool', isHandmade: true }
        });
        
        const order = await Order.create({
            userId: user._id,
            products: [product._id]
        });

        res.send('База наполнена! Теперь проверь /products и /orders');
    } catch (e) {
        res.status(500).send(e.message);
    }
});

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

app.get('/orders', async (req, res) => {
    try {
        const orders = await Order.find().populate('userId').populate('products');
        res.json(orders);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.listen(3000, () => console.log('Сервер: http://localhost:3000'));
