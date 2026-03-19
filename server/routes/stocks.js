const express = require('express');
const router = express.Router();
const StockController = require('../controllers/stocksController');

// @desc    Get all stocks (Real-time from Yahoo Finance)
// @route   GET /api/stocks
// @access  Public
router.get('/', StockController.getAllStocks);

// @desc    Get single stock by symbol (Real-time from Yahoo Finance)
// @route   GET /api/stocks/:symbol
// @access  Public
router.get('/:symbol', StockController.getStockDetail);

// @desc    Seed database with stocks, bonds, F&O
// @route   POST /api/stocks/seed
// @access  Public (demo)
router.post('/seed', StockController.seedStocks);

module.exports = router;
