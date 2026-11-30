const express = require('express');
const path = require('path');
const dotenv = require('dotenv');
const expressLayouts = require('express-ejs-layouts');

dotenv.config();

const connectDB = require('./config/database');
const indexRouter = require('./routes/index');

const app = express();

// Connect to MongoDB when the application starts.
connectDB();

// Configure EJS and the shared layout.
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(expressLayouts);
app.set('layout', 'layout');

// Middleware for form data and static files.
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

// Make the current page title and messages available to views.
app.use((req, res, next) => {
  res.locals.siteName = 'Student Assignment Tracker';
  next();
});

app.use('/', indexRouter);

// Display a simple not-found page for unknown routes.
app.use((req, res) => {
  res.status(404).render('error', {
    title: 'Page Not Found',
    message: 'The page you requested could not be found.'
  });
});

// Handle unexpected application errors.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error', {
    title: 'Error',
    message: 'Something went wrong. Please try again.'
  });
});

module.exports = app;
