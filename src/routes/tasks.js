const express = require('express');
const Task = require('../models/Task');
const { ensureAuthenticated } = require('../middleware/auth');
const router = express.Router();

router.get('/', ensureAuthenticated, async (req, res) => {
  const { search = '', status = 'All', priority = 'All' } = req.query;
  const filter = { user: req.session.user.id };

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  if (status !== 'All') {
    filter.status = status;
  }

  if (priority !== 'All') {
    filter.priority = priority;
  }

  const tasks = await Task.find(filter).sort({ dueDate: 1 });
  res.render('tasks', { title: 'Tasks', tasks, search, status, priority });
});

router.post('/', ensureAuthenticated, async (req, res) => {
  const { title, description, dueDate, priority } = req.body;
  await Task.create({
    user: req.session.user.id,
    title,
    description,
    dueDate: dueDate ? new Date(dueDate) : undefined,
    priority: priority || 'Medium',
  });
  res.redirect('/tasks');
});

router.post('/:id/complete', ensureAuthenticated, async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.session.user.id });
  if (task) {
    task.status = task.status === 'Completed' ? 'Pending' : 'Completed';
    await task.save();
  }
  res.redirect('/tasks');
});

router.post('/:id/delete', ensureAuthenticated, async (req, res) => {
  await Task.deleteOne({ _id: req.params.id, user: req.session.user.id });
  res.redirect('/tasks');
});

module.exports = router;
