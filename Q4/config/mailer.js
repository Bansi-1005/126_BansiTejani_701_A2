const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "tejanibansi05@gmail.com",
    pass: "beym yxno iohi ycso",
  },
});

module.exports = transporter;
