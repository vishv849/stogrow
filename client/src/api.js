import axios from 'axios';

// Reads VITE_API_URL from env.
// "" (empty) = same-origin Vercel deploy (frontend + backend on same URL)
// "http://localhost:5000" = local dev
// "https://your-backend.onrender.com" = separate backend
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000',
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Automatically attach JWT token from localStorage on every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => Promise.reject(error));

// Automatically handle 401 Unauthorized — clear session and redirect
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/';
        }
        return Promise.reject(error);
    }
);

export default api;
