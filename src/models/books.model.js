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

module.exports = { listBooks, findBook, createBook, updateBook, deleteBook };
