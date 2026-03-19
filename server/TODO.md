# Server Restructure TODO

## Progress
- [x] Create TODO.md
- [x] Step 1: Create new directories (constants, DB/config, DB/models, controllers, middlewares, utils)
- [x] Step 2: Extract constants/enums.js and tickers.js
- [x] Step 3: Move models/* to DB/models/* and config/db.js to DB/config/db.js
- [x] Step 4: Create utils/yahooApi.js from stocks.js helpers
- [x] Step 5: Create controllers/stocksController.js (example)
- [x] Step 6: Update routes/stocks.js to use controller
- [x] Step 7: Create middlewares/auth.js, cors.js, errorHandler.js
 - [x] Step 8: Update index.js to use new structure (DB path, middlewares)
 - [x] Step 10: Add eslint, prettier configs; update package.json, README.md
 - [ ] Step 9: Move models to DB/models/ and update imports/enums
 - [ ] Step 11: Refactor other routes (auth, funds, etc.), test server

## Notes
Approved plan for Node.js backend restructure.

