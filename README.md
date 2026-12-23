# Express LocalLibrary Tutorial

LocalLibrary is a library catalog web app built with Node.js, Express, MongoDB (Mongoose) and Pug. I am building it by following the [MDN Express tutorial](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/Express_Nodejs) (parts 1–7).

## Tech stack

- [Node.js](https://nodejs.org/) 24+ (ES modules)
- [Express](https://expressjs.com/) 5
- [MongoDB Atlas](https://www.mongodb.com/atlas) + [Mongoose](https://mongoosejs.com/) 9
- [Pug](https://pugjs.org/) templates
- [Bootstrap](https://getbootstrap.com/) 5 (from a CDN) for styling
- [morgan](https://github.com/expressjs/morgan) for request logging
- [debug](https://github.com/debug-js/debug) for debug output

## Getting started

```bash
git clone https://github.com/ptitsynamv/express-library-tutorial.git
cd express-library-tutorial
npm install
cp .env.example .env
```

Open `.env` and add your MongoDB connection string:

```
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/local_library
```

Then start the app:

```bash
npm run devstart
```

Open http://localhost:3001.

## Test data

To add sample books, authors, genres and book copies to the database, run:

```bash
node populatedb.js "<your MongoDB connection string>"
```

## Scripts

| Command            | Description                                       |
| ------------------ | ------------------------------------------------- |
| `npm start`        | Start the server                                  |
| `npm run devstart` | Start the server and restart it when files change |

To see debug messages, set the `DEBUG` variable:

```bash
DEBUG=express-locallibrary-tutorial:* npm run devstart
```

## Environment variables

The scripts read these variables from a `.env` file, if it exists. Never commit `.env`: it is in `.gitignore`.

| Variable      | Default | Description                          |
| ------------- | ------- | ------------------------------------ |
| `MONGODB_URI` | —       | MongoDB connection string (required) |
| `PORT`        | `3001`  | The port the server listens on       |

## Routes

| URL            | Description                 |
| -------------- | --------------------------- |
| `/`            | Redirects to `/catalog`     |
| `/catalog`     | Home page with record counts (books, copies, available copies, authors, genres) |
| `/users`       | Users placeholder           |
| `/users/cool/` | Shows "You're so cool"      |

### Catalog routes

The same routes exist for each model: `book`, `author`, `genre` and `bookinstance`.

| Method     | URL                              | Description          | Status          |
| ---------- | -------------------------------- | -------------------- | --------------- |
| GET        | `/catalog/<model>s`              | List of all items    | ✅ Done          |
| GET        | `/catalog/<model>/:id`           | Item detail page     | ✅ Done          |
| GET / POST | `/catalog/<model>/create`        | Create form / submit | Not implemented |
| GET / POST | `/catalog/<model>/:id/update`    | Update form / submit | Not implemented |
| GET / POST | `/catalog/<model>/:id/delete`    | Delete form / submit | Not implemented |

The detail pages show related data:

- **Book:** author, genres, summary, ISBN and all copies with their status.
- **Author:** dates of birth and death, and all books by the author.
- **Genre:** all books in the genre.
- **Book copy:** book, imprint, status and the due-back date.

A detail page for an id that doesn't exist returns a 404 error.

For example: `/catalog/books`, `/catalog/book/:id`, `/catalog/genre/create`.

The `create` routes must come before the `/:id` routes in [routes/catalog.js](routes/catalog.js). Otherwise, Express treats `create` as an id.

## Data models

| Model          | Fields                                                        | URL                         |
| -------------- | ------------------------------------------------------------- | --------------------------- |
| `Author`       | `first_name`, `family_name`, `date_of_birth`, `date_of_death` | `/catalog/author/:id`       |
| `Book`         | `title`, `author`, `summary`, `isbn`, `genre`                 | `/catalog/book/:id`         |
| `BookInstance` | `book`, `imprint`, `status`, `due_back`                       | `/catalog/bookinstance/:id` |
| `Genre`        | `name` (3–100 characters)                                     | `/catalog/genre/:id`        |

Virtual properties are computed from the stored fields and are not saved in the database:

| Model          | Virtual                                                | Example                     |
| -------------- | ------------------------------------------------------ | --------------------------- |
| all models     | `url`                                                  | `/catalog/book/<id>`        |
| `Author`       | `name`                                                 | `Asimov, Isaac`             |
| `Author`       | `date_of_birth_formatted`, `date_of_death_formatted`   | `Jan 2, 1920` (or `""`)     |
| `Author`       | `lifespan`                                             | `Jan 2, 1920 - Apr 6, 1992` |
| `BookInstance` | `due_back_formatted`                                   | `Jan 15, 2027`              |

## Project structure

```
├── app.js            # Express app: middleware, routes, error handling
├── server.js         # Connects to MongoDB and starts the HTTP server
├── populatedb.js     # Adds test data to the database
├── models/           # Mongoose models
├── controllers/      # Route handler functions for each model
├── routes/           # URL routes (index, users, catalog)
├── views/            # Pug templates
└── public/           # Static files (CSS)
```

## License

[ISC](LICENSE)
