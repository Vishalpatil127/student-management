const express = require('express');
const Task = require('../models/Task');
const Note = require('../models/Note');
const Schedule = require('../models/Schedule');
const { ensureAuthenticated } = require('../middleware/auth');
const router = express.Router();

router.get('/dashboard', ensureAuthenticated, async (req, res) => {
  const userId = req.session.user.id;
  const tasks = await Task.find({ user: userId }).sort({ dueDate: 1 });
  const notes = await Note.find({ user: userId }).sort({ createdAt: -1 }).limit(4);
  const upcoming = await Schedule.find({ user: userId, status: 'Scheduled' })
    .sort({ startTime: 1 })
    .limit(4);

  const completedTasks = tasks.filter((task) => task.status === 'Completed').length;
  const pendingTasks = tasks.filter((task) => task.status === 'Pending').length;

  const today = new Date();
  const startOfDay = new Date(today.setHours(0, 0, 0, 0));
  const endOfDay = new Date(today.setHours(23, 59, 59, 999));
  const todayTasks = tasks
    .filter((task) => task.dueDate && task.dueDate >= startOfDay && task.dueDate <= endOfDay)
    .slice(0, 4);

  res.render('dashboard', {
    title: 'Dashboard',
    tasks,
    notes,
    upcoming,
    todayTasks,
    summary: {
      totalTasks: tasks.length,
      completedTasks,
      pendingTasks,
      totalNotes: notes.length,
      upcomingSessions: upcoming.length,
    },
  });
});

module.exports = router;
