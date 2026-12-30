const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username) => { // returns boolean
  // Check if username exists in the users array
  return users.some((user) => user.username === username);
};

const authenticatedUser = (username, password) => { // returns boolean
  // Check if username and password match a record in users
  return users.some((user) => user.username === username && user.password === password);
};

// Only registered users can login
regd_users.post("/login", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  // 1. Check if username or password is missing
  if (!username || !password) {
    return res.status(400).json({ message: "Error logging in: username and password required." });
  }

  // 2. Authenticate user credentials
  if (authenticatedUser(username, password)) {
    // 3. Sign a JWT access token (secret "access" matches your middleware in index.js)
    let accessToken = jwt.sign(
      { data: password },
      "access",
      { expiresIn: 60 * 60 }
    );

    // 4. Save the token and username inside the session
    req.session.authorization = {
      accessToken,
      username
    };

    return res.status(200).send("User successfully logged in");
  } else {
    return res.status(401).json({ message: "Invalid Login. Check username and password" });
  }
});

// Add or modify a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  const review = req.query.review; // Passed as a query parameter (?review=...)
  const username = req.session.authorization?.username;

  if (!books[isbn]) {
    return res.status(404).json({ message: `Book with ISBN ${isbn} not found.` });
  }

  if (!review) {
    return res.status(400).json({ message: "Review query parameter is required." });
  }

  // Assign or overwrite the review keyed by the logged-in username
  books[isbn].reviews[username] = review;

  return res.status(200).json({
    message: `The review for the book with ISBN ${isbn} has been added/updated.`,
    reviews: books[isbn].reviews
  });
});

// Delete a book review
regd_users.delete("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  const username = req.session.authorization?.username;

  if (!books[isbn]) {
    return res.status(404).json({ message: `Book with ISBN ${isbn} not found.` });
  }

  // Check if the current user actually has a review on this book
  if (books[isbn].reviews[username]) {
    delete books[isbn].reviews[username];
    return res.status(200).json({
      message: `Reviews for the ISBN ${isbn} posted by the user ${username} deleted.`
    });
  } else {
    return res.status(404).json({
      message: `No review found for user ${username} on ISBN ${isbn}.`
    });
  }
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
