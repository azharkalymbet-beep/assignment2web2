const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const file = path.join(__dirname, '../../data/books.json');
const temporaryFile = `${file}.${process.pid}.tmp`;
let pendingWrite = Promise.resolve();

async function readAll() {
    try {
        const contents = await fs.readFile(file, 'utf8');
        return JSON.parse(contents);
    } catch (error) {
        if (error.code === 'ENOENT') {
            return [];
        }
        throw error;
    }
}

async function writeAll(books) {
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(temporaryFile, JSON.stringify(books, null, 2) + '\n');
    await fs.rename(temporaryFile, file);
}

async function changeBooks(change) {
    const operation = pendingWrite.then(async () => {
        const books = await readAll();
        const result = change(books);

        if (result !== null) {
            await writeAll(books);
        }

        return result;
    });

    // A failed write reaches its caller and the next request can still try again.
    pendingWrite = operation.catch(() => {});
    return await operation;
}

async function listBooks(author) {
    const books = await readAll();

    if (author === undefined) {
        return books;
    }

    const search = author.toLowerCase();
    return books.filter(book => book.author.toLowerCase() === search);
}

async function findBook(id) {
    const books = await readAll();
    return books.find(book => book.id === id);
}

async function createBook(data) {
    return await changeBooks(books => {
        const now = new Date().toISOString();
        const book = { id: randomUUID(), ...data, createdAt: now, updatedAt: now };
        books.push(book);
        return book;
    });
}

async function updateBook(id, data, partial) {
    return await changeBooks(books => {
        const index = books.findIndex(book => book.id === id);

        if (index === -1) {
            return null;
        }

        const previous = books[index];
        const book = {
            ...(partial ? previous : {}),
            ...data,
            id: previous.id,
            createdAt: previous.createdAt,
            updatedAt: new Date().toISOString()
        };
        books[index] = book;
        return book;
    });
}

async function deleteBook(id) {
    return await changeBooks(books => {
        const index = books.findIndex(book => book.id === id);

        if (index === -1) {
            return null;
        }

        const [removed] = books.splice(index, 1);
        return removed;
    });
}

function validateBook(body, partial = false) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return { errors: ['Request body must be a JSON object'], data: {} };
    }

    const errors = [];
    const data = {};

    const fields = ['title', 'author', 'year', 'isRead'];

    for (const field of fields) {
        if (Object.hasOwn(body, field)) {
            data[field] = body[field];
        }
    }

    for (const field of ['title', 'author']) {
        if (!Object.hasOwn(data, field)) {
            if (!partial) errors.push(`${field} is required`);
        } else if (typeof data[field] !== 'string' || !data[field].trim()) {
            errors.push(`${field} must be a non-empty string`);
        }
    }

    if (Object.hasOwn(data, 'year')) {
        if (!Number.isInteger(data.year) ||
            data.year < 1450 ||
            data.year > new Date().getFullYear()) {
            errors.push('Invalid year');
        }
    }

    if (Object.hasOwn(data, 'isRead') && typeof data.isRead !== 'boolean') {
        errors.push('isRead must be boolean');
    }

    return { errors, data };
}

module.exports = { listBooks, findBook, createBook, updateBook, deleteBook, validateBook };
