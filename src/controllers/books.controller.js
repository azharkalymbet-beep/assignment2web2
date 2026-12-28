const books = require('../models/books.model');

function bookNotFound(res) {
    return res.status(404).json({
        error: { status: 404, message: 'Book not found' }
    });
}

async function listBooks(req, res) {
    const { author } = req.query;
    const records = await books.listBooks(Array.isArray(author) ? author[0] : author);
    res.status(200).json({ count: records.length, data: records });
}

async function getBook(req, res) {
    const book = await books.findBook(req.params.id);

    if (!book) {
        return bookNotFound(res);
    }

    res.status(200).json({ data: book });
}

async function createBook(req, res) {
    const book = await books.createBook(res.locals.validatedBody);
    res.status(201).set('Location', `${req.baseUrl}/${book.id}`).json({ data: book });
}

async function updateBook(req, res) {
    const book = await books.updateBook(req.params.id, res.locals.validatedBody, req.method === 'PATCH');

    if (!book) {
        return bookNotFound(res);
    }

    res.status(200).json({ data: book });
}

async function deleteBook(req, res) {
    const book = await books.deleteBook(req.params.id);

    if (!book) {
        return bookNotFound(res);
    }

    res.status(204).end();
}

module.exports = { listBooks, getBook, createBook, updateBook, deleteBook };
