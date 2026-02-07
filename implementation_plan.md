# Stogrow - Multi-Allocation Asset Fund Analysis Platform
## MERN Stack Implementation Plan

### 1. Project Overview
**Stogrow** is a comprehensive web application designed to analyze multi-allocation asset funds. It provides users with tools to visualize asset distribution, analyze historical performance, and project future growth.

**Core Features:**
-   **Multi-Asset Dashboard:** Visual breakdown of funds across Equity, Debt, Gold, and other classes.
-   **Asset Analysis:** Detailed metrics for specific assets (CAGR, Risk, Volatility).
-   **Future Projection Engine:** Interactive tools to forecast returns based on historical data.
-   **User Portfolio:** Personal tracking of asset allocation.
-   **Premium UI/UX:** Modern, dark-mode aesthetic with glassmorphism and rich data visualization.

### 2. Technology Stack
-   **Frontend:** React (Vite), Tailwind CSS, Framer Motion, Recharts, Lucide React (Icons).
-   **Backend:** Node.js, Express.js.
-   **Database:** MongoDB (Mongoose).
-   **Authentication:** JWT (JSON Web Tokens).

### 3. Architecture

#### Directory Structure
```
/stogrow
├── client/              # React Frontend
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Main route pages
│   │   ├── context/     # Global state (Auth, Data)
│   │   └── services/    # API calls
├── server/              # Node.js Backend
│   ├── models/          # Mongoose Schemas
│   ├── routes/          # API Endpoints
│   ├── controllers/     # Logic
│   └── config/          # DB Connection
```

### 4. Implementation Steps

#### Phase 1: Setup & Foundation
1.  Initialize Project (Client & Server).
2.  Configure Tailwind CSS with a custom "premium" color palette.
3.  Set up MongoDB connection.
4.  Create basic Express server structure.

#### Phase 2: Backend Core (API)
1.  **Models:** Define `User`, `Fund`, `Asset` schemas.
2.  **Routes:** 
    -   `GET /api/funds`: Fetch all multi-allocation funds.
    -   `GET /api/analysis/:id`: Get detailed analysis for a fund.
    -   `POST /api/portfolio`: Add assets to user portfolio.
3.  **Seed Data:** Create a script to populate the DB with realistic sample data for demo purposes.

#### Phase 3: Frontend Development
1.  **Components:** Build `Card`, `Button`, `Navbar`, `Chart` components.
2.  **Pages:**
    -   **Home/Landing:** Hero section explaining the platform.
    -   **Dashboard:** Main view of funds and charts.
    -   **Analysis:** Deep dive into specific fund performance.
    -   **Planner:** Future wealth calculator.
3.  **Integration:** Connect Frontend to Backend APIs.

#### Phase 4: Polish & Refine
1.  Add animations (Framer Motion).
2.  Ensure responsive design.
3.  Final testing and bug fixes.

### 5. Design System (Aesthetics)
-   **Theme:** "FinTech Future" - Deep Navy/Black background, Neon Green/Blue accents.
-   **Typography:** Inter or Outfit (Google Fonts).
-   **Visuals:** Glassmorphism for dashboard cards, smooth gradients for charts.
