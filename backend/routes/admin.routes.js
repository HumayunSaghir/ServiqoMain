const express = require('express');
const { checkAuth, checkRole } = require('../middlewares/auth');
const verification = require('../controllers/verification');

const router = express.Router();

// Identity review of workers
router.get('/admin/workers', checkAuth, checkRole('admin'), verification.listWorkers);
router.post('/admin/workers/:id/approve', checkAuth, checkRole('admin'), verification.approve);
router.post('/admin/workers/:id/reject', checkAuth, checkRole('admin'), verification.reject);

module.exports = router;
