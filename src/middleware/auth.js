const ensureAuthenticated = (req, res, next) => {
  if (req.session && req.session.user) {
    return next();
  }
  req.session.flash = { type: 'warning', message: 'Please login to continue.' };
  res.redirect('/login');
};

module.exports = { ensureAuthenticated };
