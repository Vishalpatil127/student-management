const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const router = express.Router();

router.get('/', (req, res) => {
  if (req.session.user) {
    return res.redirect('/dashboard');
  }
  res.render('index', { title: 'Smart Student Productivity' });
});

router.get('/register', (req, res) => {
  res.render('register', { title: 'Register' });
});

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;
    if (!name || !email || !password || !confirmPassword) {
      req.session.flash = { type: 'error', message: 'Please fill in all fields.' };
      return res.redirect('/register');
    }
    if (password !== confirmPassword) {
      req.session.flash = { type: 'error', message: 'Passwords do not match.' };
      return res.redirect('/register');
    }
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      req.session.flash = { type: 'error', message: 'Email is already registered.' };
      return res.redirect('/register');
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed });
    req.session.user = { id: user._id, name: user.name, email: user.email };
    res.redirect('/dashboard');
  } catch (error) {
    console.error(error);
    req.session.flash = { type: 'error', message: 'Registration failed. Try again.' };
    res.redirect('/register');
  }
});

router.get('/login', (req, res) => {
  res.render('login', { title: 'Login' });
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      req.session.flash = { type: 'error', message: 'Invalid email or password.' };
      return res.redirect('/login');
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      req.session.flash = { type: 'error', message: 'Invalid email or password.' };
      return res.redirect('/login');
    }
    req.session.user = { id: user._id, name: user.name, email: user.email };
    res.redirect('/dashboard');
  } catch (error) {
    console.error(error);
    req.session.flash = { type: 'error', message: 'Login failed. Try again.' };
    res.redirect('/login');
  }
});

router.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.redirect('/');
  });
});

module.exports = router;
