const { performance } = require('node:perf_hooks');

function logger(req, res, next) {
    const start = performance.now();

    res.once('finish', () => {
        const timestamp = new Date().toISOString();
        const duration = Math.round(performance.now() - start);
        console.log(`[${timestamp}] ${req.id.slice(0, 8)} ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`);
    });

    next();
}

module.exports = logger;
