const express = require('express');
const { checkAuth, checkRole } = require('../middlewares/auth');
const review = require('../controllers/review');

const router = express.Router();

router.post('/reviews', checkAuth, checkRole('customer'), review.postReview);
router.get('/reviews/mine', checkAuth, checkRole('worker'), review.myReviews);

module.exports = router;
