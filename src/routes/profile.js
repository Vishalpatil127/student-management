const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { ensureAuthenticated } = require('../middleware/auth');
const router = express.Router();

router.get('/', ensureAuthenticated, async (req, res) => {
  const user = await User.findById(req.session.user.id).lean();
  res.render('profile', { title: 'Profile', user });
});

router.post('/', ensureAuthenticated, async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;
    const user = await User.findById(req.session.user.id);
    if (!user) {
      req.session.flash = { type: 'error', message: 'User not found.' };
      return res.redirect('/profile');
    }

    if (!name || !email) {
      req.session.flash = { type: 'error', message: 'Name and email are required.' };
      return res.redirect('/profile');
    }

    if (email !== user.email) {
      const existing = await User.findOne({ email });
      if (existing) {
        req.session.flash = { type: 'error', message: 'Email is already in use.' };
        return res.redirect('/profile');
      }
    }

    user.name = name;
    user.email = email;

    if (password) {
      if (password !== confirmPassword) {
        req.session.flash = { type: 'error', message: 'Passwords do not match.' };
        return res.redirect('/profile');
      }
      user.password = await bcrypt.hash(password, 10);
    }

    await user.save();
    req.session.user.name = user.name;
    req.session.user.email = user.email;
    req.session.flash = { type: 'success', message: 'Profile updated successfully.' };
    res.redirect('/profile');
  } catch (error) {
    console.error(error);
    req.session.flash = { type: 'error', message: 'Unable to update profile.' };
    res.redirect('/profile');
  }
});

module.exports = router;
