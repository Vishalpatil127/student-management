const express = require('express');
const Note = require('../models/Note');
const { ensureAuthenticated } = require('../middleware/auth');
const router = express.Router();

router.get('/', ensureAuthenticated, async (req, res) => {
  const { q = '' } = req.query;
  const filter = { user: req.session.user.id };

  if (q) {
    filter.$or = [
      { title: { $regex: q, $options: 'i' } },
      { content: { $regex: q, $options: 'i' } },
      { tags: { $regex: q, $options: 'i' } },
    ];
  }

  const notes = await Note.find(filter).sort({ createdAt: -1 });
  res.render('notes', { title: 'Notes', notes, q });
});

router.post('/', ensureAuthenticated, async (req, res) => {
  const { title, content, tags } = req.body;
  const tagArray = tags
    ? tags.split(',').map((tag) => tag.trim()).filter(Boolean)
    : [];
  await Note.create({
    user: req.session.user.id,
    title,
    content,
    tags: tagArray,
  });
  res.redirect('/notes');
});

router.post('/:id/delete', ensureAuthenticated, async (req, res) => {
  await Note.deleteOne({ _id: req.params.id, user: req.session.user.id });
  res.redirect('/notes');
});

module.exports = router;
