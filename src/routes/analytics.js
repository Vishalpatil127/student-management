const express = require('express');
const Task = require('../models/Task');
const Schedule = require('../models/Schedule');
const { ensureAuthenticated } = require('../middleware/auth');
const router = express.Router();

router.get('/', ensureAuthenticated, async (req, res) => {
  const userId = req.session.user.id;
  const tasks = await Task.find({ user: userId });
  const sessions = await Schedule.find({ user: userId });

  const completedTasks = tasks.filter((task) => task.status === 'Completed').length;
  const pendingTasks = tasks.filter((task) => task.status === 'Pending').length;
  const priorityCounts = tasks.reduce(
    (acc, task) => {
      acc[task.priority] = (acc[task.priority] || 0) + 1;
      return acc;
    },
    { Low: 0, Medium: 0, High: 0 }
  );

  const totalStudyMinutes = sessions.reduce((sum, session) => {
    const start = new Date(session.startTime);
    const end = new Date(session.endTime);
    return sum + Math.max(0, (end - start) / (1000 * 60));
  }, 0);

  const completedSessions = sessions.filter((session) => session.status === 'Completed').length;

  res.render('analytics', {
    title: 'Progress Analytics',
    metrics: {
      totalTasks: tasks.length,
      completedTasks,
      pendingTasks,
      totalSessions: sessions.length,
      completedSessions,
      studyHours: (totalStudyMinutes / 60).toFixed(1),
      priorityCounts,
      completionRate: tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0,
    },
  });
});

module.exports = router;
