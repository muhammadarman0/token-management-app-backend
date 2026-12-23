// Error Middleware
const errorMiddleware = (err, req, res, next) => {
    const statusCode = res.statusCode || 500;
    res.status(statusCode);
    res.json({
        message: err.message
    });
};

export default errorMiddleware;