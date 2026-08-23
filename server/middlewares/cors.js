const cors = require('cors');

const allowedOrigins = [
    process.env.FRONTEND_URL || 'http://localhost:5173',
    'http://localhost:5173',
    'http://localhost:3000',
];

const corsMiddleware = cors({
    origin: (origin, callback) => {
        if (!origin || 
            allowedOrigins.includes(origin) || 
            (process.env.NODE_ENV === 'development' && 
             (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')))) {
            callback(null, true);
        } else {
            callback(new Error(`CORS: origin ${origin} not allowed`));
        }
    },
    credentials: true,
});

module.exports = corsMiddleware;

