# Stogrow Server (Backend API)

Node.js + Express + Mongoose API for stock trading platform.

## Structure
```
- constants/ - enums, tickers, db config
- DB/ - models/, config/
- controllers/ - business logic
- routes/ - route definitions
- middlewares/ - auth, cors, error
- utils/ - helpers (yahooApi)
```

## Run
```bash
npm install
npm run dev
```

## Lint/Format
```bash
npm run lint
npm run format
```

## Deploy
See root DEPLOYMENT.md

