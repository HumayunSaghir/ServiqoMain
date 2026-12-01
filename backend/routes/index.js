const express = require('express');

// Every route file declares its full paths (relative to /api), so each URL is easy to find.
const router = express.Router();

router.use(require('./auth.routes'));
router.use(require('./worker.routes'));
router.use(require('./booking.routes'));
router.use(require('./job.routes'));
router.use(require('./review.routes'));
router.use(require('./notification.routes'));
router.use(require('./ai.routes'));
router.use(require('./admin.routes'));

module.exports = router;
