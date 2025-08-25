const express = require("express");
const path = require("path");
const session = require("express-session");
const FileStore = require("session-file-store")(session);
const bodyParser = require("body-parser");

const app = express();

// Middleware to parse POST body
app.use(bodyParser.urlencoded({ extended: false }));

// Session setup with file store
app.use(
  session({
    store: new FileStore({}),
    secret: "mysecretkey",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 60000 }, // 1 min session
  })
);

// Dummy user data
const user = { username: "user1", password: "user1" };

// Middleware to check if logged in
function authMiddleware(req, res, next) {
  if (req.session.loggedIn) {
    next();
  } else {
    res.redirect("/login");
  }
}

// Routes

// Home - protected
app.get("/", authMiddleware, (req, res) => {
  res.send(`<h1>Welcome ${req.session.username}!</h1>
            <a href="/logout">Logout</a>`);
});

app.get("/login", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "login.html"));
});

// Login POST handler
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (username === user.username && password === user.password) {
    req.session.loggedIn = true;
    req.session.username = username;
    return res.redirect("/");
  }
  res.send('Invalid credentials. <a href="/login">Try again</a>');
});

// Logout route
app.get("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.send("Error logging out");
    }
    res.redirect("/login");
  });
});

// Start server
app.listen(8000, () => {
  console.log(`Server running on http://localhost:8000`);
});
