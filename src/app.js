const express = require('express');
const booksRouter = require('./routes/books.routes');
const { getInfo } = require('./controllers/info.controller');
const methodNotAllowed = require('./middleware/methodNotAllowed');

const app = express();
app.enable('case sensitive routing');
app.enable('strict routing');

const infoMethodNotAllowed = methodNotAllowed('GET');

app.use(express.json());
app.route('/')
    .head(infoMethodNotAllowed)
    .get(getInfo)
    .all(infoMethodNotAllowed);
app.use('/api/books', booksRouter);

module.exports = app;
