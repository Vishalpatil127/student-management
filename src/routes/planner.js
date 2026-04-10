const express = require('express');
const Schedule = require('../models/Schedule');
const { ensureAuthenticated } = require('../middleware/auth');
const router = express.Router();

router.get('/', ensureAuthenticated, async (req, res) => {
  const { status = 'All' } = req.query;
  const filter = { user: req.session.user.id };

  if (status !== 'All') {
    filter.status = status;
  }

  const sessions = await Schedule.find(filter).sort({ startTime: 1 });
  res.render('planner', { title: 'Study Planner', sessions, status });
});

router.post('/', ensureAuthenticated, async (req, res) => {
  const { subject, description, startTime, endTime } = req.body;
  await Schedule.create({
    user: req.session.user.id,
    subject,
    description,
    startTime: new Date(startTime),
    endTime: new Date(endTime),
  });
  res.redirect('/planner');
});

router.post('/:id/complete', ensureAuthenticated, async (req, res) => {
  const session = await Schedule.findOne({ _id: req.params.id, user: req.session.user.id });
  if (session) {
    session.status = session.status === 'Completed' ? 'Scheduled' : 'Completed';
    await session.save();
  }
  res.redirect('/planner');
});

router.post('/:id/delete', ensureAuthenticated, async (req, res) => {
  await Schedule.deleteOne({ _id: req.params.id, user: req.session.user.id });
  res.redirect('/planner');
});

module.exports = router;
