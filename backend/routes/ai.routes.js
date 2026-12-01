const express = require('express');
const { checkAuth, checkRole, rateLimit } = require('../middlewares/auth');
const { fieldsAudioImage } = require('../middlewares/upload');
const ai = require('../controllers/ai');

const router = express.Router();

// Speech, text and photo understanding (Gemini, with rule-based fallbacks)
router.get('/ai/status', ai.status);
router.post('/ai/job', rateLimit({ max: 15 }), fieldsAudioImage, ai.job); // public: customers search before logging in
router.post('/ai/worker-profile', checkAuth, checkRole('worker'), fieldsAudioImage, ai.workerProfile);
router.post('/ai/transcribe', checkAuth, fieldsAudioImage, ai.transcribe);
router.post('/ai/review', checkAuth, checkRole('customer'), fieldsAudioImage, ai.review);

module.exports = router;
