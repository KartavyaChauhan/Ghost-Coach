import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pool from './db.js';

// Import our two controllers
import coachRoutes from './coachController.js';
import authRoutes from './authController.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json()); // Parses incoming JSON
app.use('/uploads', express.static('uploads')); // Serves our saved images

// API Routes
app.use('/api/health', (req, res) => {
    res.json({ status: 'Ghost Coach API is running! 👻' });
});

// Mount the controllers
app.use('/api/auth', authRoutes);  // <--- This handles /api/auth/register and /login
app.use('/api/coach', coachRoutes);

// Start the server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
