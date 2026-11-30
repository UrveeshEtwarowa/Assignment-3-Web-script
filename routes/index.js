const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignmentController');

// Home page.
router.get('/', assignmentController.home);

// Assignment listing and create form.
router.get('/assignments', assignmentController.list);
router.get('/assignments/add', assignmentController.showAddForm);
router.post('/assignments/add', assignmentController.create);

// Edit and delete routes.
router.get('/assignments/edit/:id', assignmentController.showEditForm);
router.post('/assignments/edit/:id', assignmentController.update);
router.post('/assignments/delete/:id', assignmentController.remove);

module.exports = router;
