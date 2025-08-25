const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer")
const app = express();

app.set("view engine", "ejs");

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Multer Setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  fileFilter: function (req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== ".jpg" && ext !== ".jpeg" && ext !== ".png") {
      return cb(new Error("Only images are allowed"));
    }
    cb(null, true);
  },
});


app.get("/form", (req, res) => {
  res.render("form", { data: {}, errors: {} });
});

app.post(
  "/",
  upload.fields([
    { name: "profilePic", maxCount: 1 },
    { name: "otherPics", maxCount: 5 },
  ]),
  (req, res) => {
    const { username, password, confirmPassword, email, gender } = req.body;
    const hobbies = req.body.hobbies
      ? Array.isArray(req.body.hobbies)
        ? req.body.hobbies
        : [req.body.hobbies]
      : [];

    let errors = {};

    // Validations
    if (!username) errors.username = "Username is required.";
    if (!password) errors.password = "Password is required.";
    if (password !== confirmPassword)
      errors.confirmPassword = "Passwords do not match.";
    if (!email || !email.includes("@")) errors.email = "Valid email is required.";
    if (!gender) errors.gender = "Gender is required.";
    if (hobbies.length === 0) errors.hobbies = "Select at least one hobby.";
    if (!req.files["profilePic"]) errors.profilePic = "Upload a profile picture.";

    let otherPics = [];
    if (req.files["otherPics"]) {
      otherPics = req.files["otherPics"].map((file) => "/" + file.path.replace(/\\/g, "/"));
    }

    const profilePic = req.files["profilePic"]
      ? "/" + req.files["profilePic"][0].path.replace(/\\/g, "/")
      : "";

    const data = {
      username,
      password,
      confirmPassword,
      email,
      gender,
      hobbies,
      profilePic,
      otherPics,
    };

    // If errors, render form with data
    if (Object.keys(errors).length > 0) {
      return res.render("form", { data, errors });
    }

    // Save data as JSON
    const jsonFile = `uploads/${username}-${Date.now()}.json`;
    fs.writeFileSync(jsonFile, JSON.stringify(data, null, 2));
    data.downloadFile = "/" + jsonFile.replace(/\\/g, "/");

    // Show result
    res.render("result", { data });
  }
);

app.get("", (req, res) => {
  res.redirect("/form");
});

app.listen(8000, () => {
  console.log('Server running on http://localhost:8000');
});






