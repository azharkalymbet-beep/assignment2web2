const express = require('express');
const booksRouter = require('./routes/books.routes');
const { getInfo } = require('./controllers/info.controller');
const methodNotAllowed = require('./middleware/methodNotAllowed');
const requestId = require('./middleware/requestId');
const logger = require('./middleware/logger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.enable('case sensitive routing');
app.enable('strict routing');

const infoMethodNotAllowed = methodNotAllowed('GET');

app.use(requestId);
app.use(logger);
app.use(express.json());
app.route('/')
    .head(infoMethodNotAllowed)
    .get(getInfo)
    .all(infoMethodNotAllowed);
app.use('/api/books', booksRouter);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
