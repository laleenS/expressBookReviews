const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE_URL = "http://localhost:5000";

// Register a new user
public_users.post("/register", (req,res) => {
    const username = req.body.username;
    const password = req.body.password;

    if (!username || !password) {
        return res.status(404).json({ message: "Unable to register user. Username and password are required." });
    }
    if (!isValid(username)) {
        return res.status(404).json({ message: "User already exists!" });
    }

    users.push({ username: username, password: password });
    return res.status(200).json({ message: "User successfully registered. Now you can login" });
});

// Task 10: Get the book list available in the shop (async/await)
public_users.get('/', async function (req, res) {
    try {
        const allBooks = await new Promise((resolve) => resolve(books));
        return res.status(200).send(JSON.stringify(allBooks, null, 4));
    } catch (err) {
        return res.status(500).json({ message: "Error getting books" });
    }
});

// Task 11: Get book details based on ISBN (Promise)
public_users.get('/isbn/:isbn', function (req, res) {
    const isbn = req.params.isbn;
    new Promise((resolve, reject) => {
        if (books[isbn]) {
            resolve(books[isbn]);
        } else {
            reject("Book not found");
        }
    })
    .then((book) => res.status(200).send(JSON.stringify(book, null, 4)))
    .catch((err) => res.status(404).json({ message: err }));
});

// Task 12: Get book details based on author (Promise)
public_users.get('/author/:author', function (req, res) {
    const author = req.params.author;
    new Promise((resolve, reject) => {
        const result = Object.keys(books)
            .filter((key) => books[key].author === author)
            .map((key) => ({ isbn: key, ...books[key] }));
        if (result.length > 0) {
            resolve(result);
        } else {
            reject("No books found by this author");
        }
    })
    .then((result) => res.status(200).send(JSON.stringify(result, null, 4)))
    .catch((err) => res.status(404).json({ message: err }));
});

// Task 13: Get all books based on title (Promise)
public_users.get('/title/:title', function (req, res) {
    const title = req.params.title;
    new Promise((resolve, reject) => {
        const result = Object.keys(books)
            .filter((key) => books[key].title === title)
            .map((key) => ({ isbn: key, ...books[key] }));
        if (result.length > 0) {
            resolve(result);
        } else {
            reject("No books found with this title");
        }
    })
    .then((result) => res.status(200).send(JSON.stringify(result, null, 4)))
    .catch((err) => res.status(404).json({ message: err }));
});

// Get book review
public_users.get('/review/:isbn', function (req, res) {
    const isbn = req.params.isbn;
    if (books[isbn]) {
        return res.status(200).send(JSON.stringify(books[isbn].reviews, null, 4));
    }
    return res.status(404).json({ message: "Book not found" });
});

// ---------------------------------------------------------------
// Tasks 10 to 13 using Axios with async/await and Promises.
// These call the endpoints above over HTTP.
// ---------------------------------------------------------------

// Task 10: Get all books using async/await with Axios
const getAllBooks = async () => {
    try {
        const response = await axios.get(`${BASE_URL}/`);
        console.log(response.data);
        return response.data;
    } catch (error) {
        console.error("Error fetching all books:", error.message);
    }
};

// Task 11: Get book details by ISBN using Promises with Axios
const getBookByISBN = (isbn) => {
    return axios.get(`${BASE_URL}/isbn/${isbn}`)
        .then((response) => {
            console.log(response.data);
            return response.data;
        })
        .catch((error) => {
            console.error("Error fetching book by ISBN:", error.message);
        });
};

// Task 12: Get book details by author using async/await with Axios
const getBooksByAuthor = async (author) => {
    try {
        const response = await axios.get(`${BASE_URL}/author/${encodeURIComponent(author)}`);
        console.log(response.data);
        return response.data;
    } catch (error) {
        console.error("Error fetching books by author:", error.message);
    }
};

// Task 13: Get book details by title using async/await with Axios
const getBooksByTitle = async (title) => {
    try {
        const response = await axios.get(`${BASE_URL}/title/${encodeURIComponent(title)}`);
        console.log(response.data);
        return response.data;
    } catch (error) {
        console.error("Error fetching books by title:", error.message);
    }
};

module.exports.general = public_users;
module.exports.getAllBooks = getAllBooks;
module.exports.getBookByISBN = getBookByISBN;
module.exports.getBooksByAuthor = getBooksByAuthor;
module.exports.getBooksByTitle = getBooksByTitle;
