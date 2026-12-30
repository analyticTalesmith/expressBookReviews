const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();


public_users.post("/register", (req,res) => {
    const username = req.body.username;
    const password = req.body.password;
  
    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required." });
    }
  
    const userExists = users.some((user) => user.username === username);
  
    if (userExists) {
      return res.status(409).json({ message: "User already exists!" });
    }
  
    users.push({ username: username, password: password });
    return res.status(200).json({ message: "User successfully registered. Now you can login" });
  });

public_users.get('/books-data', (req, res) => {
    return res.status(200).json(books);
});

// Get the book list available in the shop
public_users.get('/', function (req, res) {
    axios.get('http://localhost:5000/books-data')
      .then((response) => {
        return res.status(200).send(JSON.stringify(response.data, null, 4));
      })
      .catch((error) => {
        return res.status(500).json({ message: "Error retrieving book list", error: error.message });
      });
  });

// Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
    const isbn = req.params.isbn;
  
    axios.get('http://localhost:5000/books-data')
      .then((response) => {
        const book = response.data[isbn];
        if (book) {
          return res.status(200).send(JSON.stringify(book, null, 4));
        } else {
          return res.status(404).json({ message: "Book not found" });
        }
      })
      .catch((error) => {
        return res.status(500).json({ message: "Error retrieving book by ISBN", error: error.message });
      });
  });

// Get book details based on author
public_users.get('/author/:author', function (req, res) {
  const author = req.params.author;

  axios.get('http://localhost:5000/books-data')
    .then((response) => {
      const allBooks = response.data;
      const bookKeys = Object.keys(allBooks);
      let filteredBooks = [];

      bookKeys.forEach((key) => {
        if (allBooks[key].author === author) {
          filteredBooks.push({
            isbn: key,
            title: allBooks[key].title,
            reviews: allBooks[key].reviews
          });
        }
      });

      if (filteredBooks.length > 0) {
        return res.status(200).send(JSON.stringify({ booksbyauthor: filteredBooks }, null, 4));
      } else {
        return res.status(404).json({ message: "No books found by this author" });
      }
    })
    .catch((error) => {
      return res.status(500).json({ message: "Error retrieving books by author", error: error.message });
    });
});
  
// Get all books based on title
public_users.get('/title/:title', function (req, res) {
    const title = req.params.title;
  
    axios.get('http://localhost:5000/books-data')
      .then((response) => {
        const allBooks = response.data;
        const bookKeys = Object.keys(allBooks);
        let filteredBooks = [];
  
        bookKeys.forEach((key) => {
          if (allBooks[key].title === title) {
            filteredBooks.push({
              isbn: key,
              author: allBooks[key].author,
              reviews: allBooks[key].reviews
            });
          }
        });
  
        if (filteredBooks.length > 0) {
          return res.status(200).send(JSON.stringify({ booksbytitle: filteredBooks }, null, 4));
        } else {
          return res.status(404).json({ message: "No books found with this title" });
        }
      })
      .catch((error) => {
        return res.status(500).json({ message: "Error retrieving books by title", error: error.message });
      });
  });
  
// Get book review
public_users.get('/review/:isbn', function (req, res) {
    const isbn = req.params.isbn;
    const book = books[isbn];

    if (book) {
        return res.status(200).send(JSON.stringify(book.reviews, null, 4));
    } else {
        return res.status(404).json({ message: "Book not found" });
    }
});
  

module.exports.general = public_users;
