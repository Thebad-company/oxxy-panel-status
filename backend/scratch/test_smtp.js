const nodemailer = require('nodemailer');
require('dotenv').config();
const { decrypt } = require('./src/utils/crypto-utils.js');

const MASTER_KEY = "03985d23c0965bfd167bdfb4da9bb304";

const smtp_pass = process.env.SMTP_PASS.startsWith('enc:') 
    ? decrypt(process.env.SMTP_PASS.slice(4), MASTER_KEY)
    : process.env.SMTP_PASS;

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: smtp_pass,
  },
});

console.log('Testing connection with user:', process.env.SMTP_USER);
transporter.verify((error, success) => {
  if (error) {
    console.error('SMTP Error:', error.message);
  } else {
    console.log('SMTP connection successful!');
  }
  process.exit();
});
