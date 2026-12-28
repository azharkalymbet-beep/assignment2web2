const express = require('express');
const { getInfo } = require('./controllers/info.controller');

const app = express();

app.use(express.json());
app.get('/', getInfo);

module.exports = app;
