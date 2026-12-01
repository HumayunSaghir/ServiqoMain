const express = require('express');
const { checkAuth } = require('../middlewares/auth');
const notification = require('../controllers/notification');

const router = express.Router();

router.get('/notifications', checkAuth, notification.list);
router.post('/notifications/read', checkAuth, notification.markRead);

module.exports = router;
