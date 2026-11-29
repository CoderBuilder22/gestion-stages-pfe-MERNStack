import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/bd.js';

import authRoutes from './routes/authRoutes.js';
import utilisateurRoutes from './routes/utilisateurRoutes.js';


dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
    origin: 'http://localhost:5173'
}));

app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/utilisateurs', utilisateurRoutes);

// Home route
app.get('/', (req, res) => {
    res.send('Backend is running successfully!');
});

// Database connection and server
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}).catch((error) => {
    console.error("Database connection failed:", error);
});