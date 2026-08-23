import axios from 'axios';

// Use Vite's proxy in development (baseURL = ''), so requests go through /api
// and Vite forwards to http://127.0.0.1:5000 — no cross-origin CORS issues.
// For production, VITE_API_URL should be set to the deployed backend URL.
const BASE_URL = import.meta.env.VITE_API_URL ?? '';

const api = axios.create({
    baseURL: BASE_URL,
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

// Automatically handle 401 Unauthorized — clear session and redirect to home.
// Exception: don't redirect if we're already on an auth page (login/signup).
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            const authPages = ['/login', '/signup'];
            const isAuthPage = authPages.some(p => window.location.pathname.startsWith(p));
            if (!isAuthPage) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
