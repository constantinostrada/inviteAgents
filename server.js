const express = require('express');
const bcrypt = require('bcrypt');

const app = express();
const PORT = process.env.PORT || 3000;
const SALT_ROUNDS = 10;

app.use(express.json());

const users = [];
let nextUserId = 1;

app.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body || {};

        if (!name || !email || !password) {
            return res.status(400).json({
                error: 'name, email, and password are required'
            });
        }

        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

        const user = {
            id: nextUserId++,
            name,
            email,
            password: hashedPassword
        };

        users.push(user);

        return res.status(201).json({
            id: user.id,
            name: user.name,
            email: user.email
        });
    } catch (error) {
        return res.status(500).json({
            error: 'Internal server error'
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
