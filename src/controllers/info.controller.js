function getInfo(req, res) {
    res.status(200).json({
        data: {
            name: 'Azhar Kalymbet',
            group: 'SE-2534',
            variant: 1,
            resource: 'Books',
            endpoints: [
                'GET /',
                'GET /api/books',
                'GET /api/books/:id',
                'POST /api/books',
                'PUT /api/books/:id',
                'PATCH /api/books/:id',
                'DELETE /api/books/:id'
            ]
        }
    });
}

module.exports = { getInfo };
