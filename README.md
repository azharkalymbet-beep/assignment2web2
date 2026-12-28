# Assignment 2 — Books REST API with Express

- **Student** Azhar Kalymbet
- **Group** SE-2534
- **Last digit of student ID** 1
- **Variant** 1 — Books

## Run locally

Requires Node.js 22 or newer and npm.

```bash
npm install
npm start
```

The default address is http://localhost:3000. Set the `PORT` environment variable to change the port. For development with automatic restart, use `npm run dev`.

## API endpoints

| Method | Path | Behavior | Success |
| --- | --- | --- | --- |
| GET | `/` | Return student and API information | 200 |
| GET | `/api/books` | List books, optionally filtered by `?author=...` | 200 |
| GET | `/api/books/:id` | Find a book by ID | 200 |
| POST | `/api/books` | Create a book and return its URL in `Location` | 201 |
| PUT | `/api/books/:id` | Replace the book's editable fields | 200 |
| PATCH | `/api/books/:id` | Update only the supplied fields | 200 |
| DELETE | `/api/books/:id` | Delete a book and return an empty body | 204 |

The author filter matches the full name without regard to case. For example, `GET /api/books?author=george%20orwell` returns two of the sample books.

A single record has the shape `{ data: book }`. A list has the shape `{ count, data }`. Errors return an `error` object with `status` and `message`. A validation error adds an array of `details`. Unsupported methods on known routes return 405 with an `Allow` header. Each response has an `X-Request-Id` header, and a 500 response includes the same ID in its error body.

### Book fields

| Field | Rule |
| --- | --- |
| `title` | Required on POST and PUT. Non-empty string. |
| `author` | Required on POST and PUT. Non-empty string. |
| `year` | Optional integer from 1450 through the current year. |
| `isRead` | Optional boolean. |

POST and PUT use the full set of validation rules. Omitting an optional field in PUT clears its previous value. PATCH validates the editable fields present in the request. The server controls `id`, `createdAt` and `updatedAt` and ignores unknown fields.

## Architecture

The request ID and logger middleware run first, followed by `express.json()`, which parses the request body. The books router matches the method and path and runs validation before the controller for POST, PUT and PATCH. The controller calls the model and sends the HTTP response. The model owns the validation rules and asynchronously reads or writes `data/books.json`. Unmatched routes reach the 404 middleware, and synchronous throws or rejected controller promises reach the final error handler.

## What Express replaced

- Manual method and path checks are now `express.Router()` route declarations.
- The route ID comes from `req.params.id` in place of a regular expression.
- The author filter comes from `req.query.author` in place of a manually created URL object.
- `express.json()` reads and parses request bodies in place of the manual stream loop.
- `res.status()`, `res.set()` and `res.json()` handle status, headers and JSON serialization.
- Express 5 forwards rejected promises from async controllers to the error handler. [Express error handling](https://expressjs.com/en/guide/error-handling/)

## Postman

Import [the Collection v2.1 file](postman/assignment2.postman_collection.json) and run it in order with the API running. It covers all seven endpoints, the author filter and five error cases. Create Book stores the temporary ID for the following requests. Delete Book removes the temporary record.

## AI usage statement

OpenAI Codex was used to read the assignment, adapt the Assignment 1 API to Express 5, prepare the README and Postman collection, and run local verification.
