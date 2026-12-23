# Express LocalLibrary Tutorial

LocalLibrary is a library catalog web app built with Node.js, Express, MongoDB (Mongoose) and Pug. I am building it by following the [MDN Express tutorial](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/Express_Nodejs) (parts 1–7).

## Tech stack

- [Node.js](https://nodejs.org/) 24+ (ES modules)
- [Express](https://expressjs.com/) 5
- [MongoDB Atlas](https://www.mongodb.com/atlas) + [Mongoose](https://mongoosejs.com/) 9
- [Pug](https://pugjs.org/) templates
- [Bootstrap](https://getbootstrap.com/) 5 (from a CDN) for styling
- [express-validator](https://express-validator.github.io/) for form validation and sanitization
- [morgan](https://github.com/expressjs/morgan) for request logging
- [debug](https://github.com/debug-js/debug) for debug output
- [helmet](https://helmetjs.github.io/), [compression](https://github.com/expressjs/compression) and [express-rate-limit](https://github.com/express-rate-limit/express-rate-limit) for production security and performance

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

To see debug messages, set the `DEBUG` variable to one or more of these names:

| Name                              | Messages                                   |
| --------------------------------- | ------------------------------------------ |
| `express-locallibrary-tutorial:*` | Server start (port)                        |
| `catalog`                         | Invalid ids in catalog URLs                |
| `author`                          | Author not found on the update page        |

Git Bash:

```bash
DEBUG=author,catalog npm run devstart
```

PowerShell:

```powershell
$env:DEBUG="author,catalog"; npm run devstart
```

You can also add `DEBUG=author,catalog` to `.env`.

## Environment variables

The scripts read these variables from a `.env` file, if it exists. Never commit `.env`: it is in `.gitignore`.

| Variable      | Default | Description                          |
| ------------- | ------- | ------------------------------------ |
| `MONGODB_URI` | —       | MongoDB connection string (required) |
| `PORT`        | `3001`  | The port the server listens on       |
| `NODE_ENV`    | `development` | Set to `production` on the hosting. In production, error pages hide the stack trace, and Express caches view templates. |
| `DEBUG`       | —       | Names of debug messages to show (see [Scripts](#scripts)) |

## Routes

| URL            | Description                 |
| -------------- | --------------------------- |
| `/`            | Redirects to `/catalog`     |
| `/catalog`     | Home page with record counts (books, copies, available copies, authors, genres) |
| `/users`       | Users placeholder           |
| `/users/cool/` | Shows "You're so cool"      |

### Catalog routes

The same routes exist for each model: `book`, `author`, `genre` and `bookinstance`.

| Method     | URL                              | Description          |
| ---------- | -------------------------------- | -------------------- |
| GET        | `/catalog/<model>s`              | List of all items    |
| GET        | `/catalog/<model>/:id`           | Item detail page     |
| GET / POST | `/catalog/<model>/create`        | Create form / submit |
| GET / POST | `/catalog/<model>/:id/update`    | Update form / submit |
| GET / POST | `/catalog/<model>/:id/delete`    | Delete form / submit |

The detail pages show related data and have links to update and delete the record:

- **Book:** author, genres, summary, ISBN and all copies with their status.
- **Author:** dates of birth and death, and all books by the author.
- **Genre:** all books in the genre.
- **Book copy:** book, imprint, status and the due-back date.

A URL with an id that doesn't exist returns a 404 error. This includes ids that are not valid MongoDB ids (for example, `/catalog/author/notexist`): [routes/catalog.js](routes/catalog.js) checks every `:id` before the controller runs.

### Forms

- Create and update use the same form for each model (for example, `author_form.pug`). The update form is filled with the saved values.
- All form input is validated and sanitized with express-validator. If the input is invalid, the form is shown again with the entered values and the error messages.
- Creating or renaming a genre checks that no other genre has the same name (upper or lower case doesn't matter).

### Deleting records

A record can't be deleted while other records refer to it. In this case, the delete page lists those records and asks you to delete them first.

| To delete    | First delete      |
| ------------ | ----------------- |
| Author       | All their books   |
| Genre        | All its books     |
| Book         | All its copies    |
| Book copy    | — (nothing)       |

For example: `/catalog/books`, `/catalog/book/:id`, `/catalog/genre/create`.

The `create` routes must come before the `/:id` routes in [routes/catalog.js](routes/catalog.js). Otherwise, Express treats `create` as an id.

## Security and performance

[app.js](app.js) adds this middleware for production:

| Middleware           | What it does                                                                                   |
| -------------------- | ---------------------------------------------------------------------------------------------- |
| `helmet`             | Sets a Content Security Policy. Scripts can load only from this site and `cdn.jsdelivr.net` (Bootstrap). |
| `express-rate-limit` | Allows at most 20 requests per minute from one IP address.                                     |
| `compression`        | Compresses (gzip) the responses.                                                               |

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
| `Author`       | `date_of_birth_yyyy_mm_dd`, `date_of_death_yyyy_mm_dd` | `1920-01-02` (or `""`)      |
| `BookInstance` | `due_back_formatted`                                   | `Jan 15, 2027`              |
| `BookInstance` | `due_back_yyyy_mm_dd`                                  | `2027-01-15`                |

The `_yyyy_mm_dd` virtuals fill the date inputs in the forms, because `<input type="date">` only accepts dates in the `YYYY-MM-DD` format.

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
