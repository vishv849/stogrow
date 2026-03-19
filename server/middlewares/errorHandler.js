// Global error handler middleware
const errorHandler = (err, req, res, next) => {
    console.error('Error:', err.message, err.stack);

    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        success: false,
        message: err.message || 'Server Error'
    });
};

module.exports = errorHandler;

