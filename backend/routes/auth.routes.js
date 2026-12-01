const express = require('express');
const { checkAuth, rateLimit } = require('../middlewares/auth');
const { upload } = require('../middlewares/upload');
const auth = require('../controllers/auth');

const router = express.Router();

// Email sign-up, log-in, one-click demo accounts and the signed-in user's own profile
router.post('/auth/signup', rateLimit({ max: 10 }), auth.signup);
router.post('/auth/login', rateLimit({ max: 20 }), auth.login);
router.post('/auth/demo', rateLimit({ max: 30 }), auth.demoLogin);
router.post('/auth/logout', auth.logout);
router.get('/auth/me', checkAuth, auth.me);
router.put('/auth/me', checkAuth, auth.updateMe);
router.post('/auth/me/avatar', checkAuth, upload.single('image'), auth.setAvatar);
router.delete('/auth/me/avatar', checkAuth, auth.removeAvatar);

module.exports = router;
