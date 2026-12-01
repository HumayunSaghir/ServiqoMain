const express = require('express');
const { checkAuth, checkRole } = require('../middlewares/auth');
const job = require('../controllers/job');
const recommend = require('../controllers/recommend');

const router = express.Router();

// Job posts, bids and AI worker recommendations
router.post('/jobs', checkAuth, checkRole('customer'), job.createJob);
router.get('/jobs/mine', checkAuth, checkRole('customer'), job.myJobs);
router.get('/jobs/feed', checkAuth, checkRole('worker'), job.feed);
router.get('/jobs/bids/mine', checkAuth, checkRole('worker'), job.myBids);
router.get('/jobs/:id', checkAuth, job.getJob);
router.post('/jobs/:id/bids', checkAuth, checkRole('worker'), job.placeBid);
router.delete('/jobs/:id/bids/mine', checkAuth, checkRole('worker'), job.withdrawBid);
router.post('/jobs/:id/bids/:bidId/accept', checkAuth, checkRole('customer'), job.acceptBid);
router.get('/jobs/:id/recommendations', checkAuth, checkRole('customer'), recommend.forJob);
router.post('/jobs/:id/invite', checkAuth, checkRole('customer'), recommend.invite);
router.post('/jobs/:id/cancel', checkAuth, checkRole('customer'), job.cancelJob);

module.exports = router;
