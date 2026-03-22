# Stogrow - Multi-Allocation Asset Fund Analysis

A premium MERN stack application for analyzing multi-asset funds, visualizing portfolio allocation, and projecting future wealth.

## Features
-   **Multi-Asset Dashboard**: Tracks funds across Equity, Debt, Gold, and more.
-   **Deep Analysis**: Interactive charts for asset allocation and performance history.
-   **Future Projection**: Calculator to estimate future returns based on CAGR.
-   **Premium UI**: Dark mode, glassmorphism design, and smooth animations using Tailwind CSS & Framer Motion.

## Tech Stack
-   **Frontend**: React (Vite), Tailwind CSS, Framer Motion, Recharts.
-   **Backend**: Node.js, Express.js, MongoDB (Mongoose).

## Getting Started

1.  **Install Dependencies** (Root, Client, Server):
    ```bash
    npm install
    npm run install-all
    ```

2.  **Start the Application**:
    ```bash
    npm start
    ```
    This will launch both the Backend (Port 5000) and Frontend (Port 5173/5174).

3.  **Seed Data** (Optional, for demo):
    ```bash
    npm run seed
    ```

## Environment Variables
-   **Server**: `.env` file in `server/` directory.
    -   `MONGO_URI`: MongoDB connection string.
    -   `PORT`: Backend port (default 5000).
    -   `NODE_ENV`: Environment (development/production).
-   **Client**: `.env` file in `client/` directory.
    -   `VITE_API_URL`: Backend API URL.

## Deployment

Ready to make your website live? 🚀

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for a complete step-by-step guide to deploy:
-   **Frontend** on Vercel (free)
-   **Backend** on Render (free)
-   **Database** on MongoDB Atlas (free)

Quick start:
```bash
./deploy-helper.sh
```

## Project Structure
-   `/client`: React Frontend application.
-   `/server`: Node.js/Express Backend API.
# stogrow
