function methodNotAllowed(methods) {
    return (req, res) => {
        res.status(405).set('Allow', methods).json({
            error: { status: 405, message: 'Method not allowed' }
        });
    };
}

module.exports = methodNotAllowed;
