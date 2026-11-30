const Assignment = require('../models/assignment');

// Display the home page with a few assignment totals.
exports.home = async (req, res, next) => {
  try {
    const total = await Assignment.countDocuments();
    const completed = await Assignment.countDocuments({ status: 'Completed' });
    const pending = await Assignment.countDocuments({ status: { $ne: 'Completed' } });

    res.render('index', {
      title: 'Home',
      total,
      completed,
      pending
    });
  } catch (error) {
    next(error);
  }
};

// Retrieve all assignment documents and display them.
exports.list = async (req, res, next) => {
  try {
    const assignments = await Assignment.find().sort({ dueDate: 1 });
    res.render('assignments', {
      title: 'Assignments',
      assignments,
      message: req.query.message || ''
    });
  } catch (error) {
    next(error);
  }
};

// Display the form used to create an assignment.
exports.showAddForm = (req, res) => {
  res.render('addAssignment', {
    title: 'Add Assignment',
    error: ''
  });
};

// Validate the submitted form and save a new assignment.
exports.create = async (req, res) => {
  try {
    const { title, course, description, dueDate, priority, status } = req.body;

    if (!title || !course || !dueDate) {
      return res.status(400).render('addAssignment', {
        title: 'Add Assignment',
        error: 'Assignment title, course, and due date are required.'
      });
    }

    await Assignment.create({
      title,
      course,
      description,
      dueDate,
      priority,
      status
    });

    res.redirect('/assignments?message=Assignment%20added%20successfully');
  } catch (error) {
    res.status(400).render('addAssignment', {
      title: 'Add Assignment',
      error: 'Unable to save the assignment. Check the information and try again.'
    });
  }
};

// Find one assignment and show its current information in the edit form.
exports.showEditForm = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).render('error', {
        title: 'Assignment Not Found',
        message: 'The assignment could not be found.'
      });
    }

    res.render('editAssignment', {
      title: 'Edit Assignment',
      assignment,
      error: ''
    });
  } catch (error) {
    next(error);
  }
};

// Update the selected assignment in MongoDB.
exports.update = async (req, res) => {
  try {
    const { title, course, description, dueDate, priority, status } = req.body;

    if (!title || !course || !dueDate) {
      const assignment = await Assignment.findById(req.params.id);
      if (!assignment) {
        return res.status(404).render('error', {
          title: 'Assignment Not Found',
          message: 'The assignment could not be found.'
        });
      }

      return res.status(400).render('editAssignment', {
        title: 'Edit Assignment',
        assignment: { ...assignment.toObject(), ...req.body },
        error: 'Assignment title, course, and due date are required.'
      });
    }

    const assignment = await Assignment.findByIdAndUpdate(
      req.params.id,
      { title, course, description, dueDate, priority, status },
      { new: true, runValidators: true }
    );

    if (!assignment) {
      return res.status(404).render('error', {
        title: 'Assignment Not Found',
        message: 'The assignment could not be found.'
      });
    }

    res.redirect('/assignments?message=Assignment%20updated%20successfully');
  } catch (error) {
    res.status(400).render('error', {
      title: 'Update Error',
      message: 'Unable to update this assignment. Please check the information.'
    });
  }
};

// Delete an assignment after the user confirms in the browser.
exports.remove = async (req, res, next) => {
  try {
    const assignment = await Assignment.findByIdAndDelete(req.params.id);

    if (!assignment) {
      return res.status(404).render('error', {
        title: 'Assignment Not Found',
        message: 'The assignment could not be found.'
      });
    }

    res.redirect('/assignments?message=Assignment%20deleted%20successfully');
  } catch (error) {
    next(error);
  }
};
