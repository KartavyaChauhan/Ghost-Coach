import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from './db.js';

const router = express.Router();

router.post('/register', async (req, res) => {
    const { full_name, email, password, sport, position, experience_level } = req.body;

    try {
        // Check if user exists
        const userExists = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userExists.rows.length > 0) {
            return res.status(400).json({ error: 'Email already registered.' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);

        // Insert user
        const newUser = await pool.query(
            `INSERT INTO users (full_name, email, password_hash, sport, position, experience_level) 
             VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, full_name, sport, position, experience_level`,
            [full_name, email, password_hash, sport, position, experience_level]
        );

        // Generate Token
        const token = jwt.sign(
            { id: newUser.rows[0].id, ...newUser.rows[0] }, 
            process.env.JWT_SECRET, 
            { expiresIn: '24h' }
        );

        res.status(201).json({ token, user: newUser.rows[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error during registration.' });
    }
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (user.rows.length === 0) return res.status(400).json({ error: 'Invalid credentials.' });

        const validPassword = await bcrypt.compare(password, user.rows[0].password_hash);
        if (!validPassword) return res.status(400).json({ error: 'Invalid credentials.' });

        const token = jwt.sign(
            { 
                id: user.rows[0].id, 
                full_name: user.rows[0].full_name, 
                position: user.rows[0].position,
                experience_level: user.rows[0].experience_level
            }, 
            process.env.JWT_SECRET, 
            { expiresIn: '24h' }
        );

        res.json({ token, user: { id: user.rows[0].id, full_name: user.rows[0].full_name } });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error during login.' });
    }
});

export default router;