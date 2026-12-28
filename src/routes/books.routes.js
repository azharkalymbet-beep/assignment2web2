const express = require('express');
const controller = require('../controllers/books.controller');
const { validateBook } = require('../models/books.model');
const validate = require('../middleware/validate');
const methodNotAllowed = require('../middleware/methodNotAllowed');

const router = express.Router({ caseSensitive: true, strict: true });
const collectionMethodNotAllowed = methodNotAllowed('GET, POST');
const itemMethodNotAllowed = methodNotAllowed('GET, PUT, PATCH, DELETE');
const validateFullBook = validate(validateBook);
const validatePartialBook = validate(validateBook, { partial: true });

router.route('/')
    .head(collectionMethodNotAllowed)
    .get(controller.listBooks)
    .post(validateFullBook, controller.createBook)
    .all(collectionMethodNotAllowed);

router.route('/:id')
    .head(itemMethodNotAllowed)
    .get(controller.getBook)
    .put(validateFullBook, controller.updateBook)
    .patch(validatePartialBook, controller.updateBook)
    .delete(controller.deleteBook)
    .all(itemMethodNotAllowed);

module.exports = router;
