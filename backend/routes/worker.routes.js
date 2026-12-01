const express = require('express');
const { checkAuth, optionalAuth, checkRole, rateLimit } = require('../middlewares/auth');
const { upload, fieldsDocs } = require('../middlewares/upload');
const worker = require('../controllers/worker');
const verification = require('../controllers/verification');

const router = express.Router();

// Discovery (public): areas, nearby workers and worker profiles
router.get('/areas', worker.listAreas);
router.get('/workers', optionalAuth, worker.searchWorkers);
router.get('/workers/:id', optionalAuth, worker.getWorkerPublicProfile);

// Worker self-service
router.get('/worker/dashboard', checkAuth, checkRole('worker'), worker.getWorkerDashboard);
router.put('/worker/profile', checkAuth, checkRole('worker'), worker.updateWorkerProfile);
router.put('/worker/availability', checkAuth, checkRole('worker'), worker.updateAvailability);
router.post('/worker/photos', checkAuth, checkRole('worker'), upload.fields([{ name: 'image', maxCount: 6 }]), worker.addPhotos);
router.post('/worker/verification', checkAuth, checkRole('worker'), rateLimit({ max: 10 }), fieldsDocs, verification.submit);

module.exports = router;
