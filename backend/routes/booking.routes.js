const express = require('express');
const { checkAuth, checkRole } = require('../middlewares/auth');
const { fieldsAudioImage } = require('../middlewares/upload');
const booking = require('../controllers/booking');

const router = express.Router();

// Bookings, chat and price agreement
router.post('/bookings', checkAuth, checkRole('customer'), booking.createBooking);
router.get('/bookings/mine', checkAuth, booking.myBookings);
router.get('/bookings/:id', checkAuth, booking.getBooking);
router.get('/bookings/:id/messages', checkAuth, booking.getMessages);
router.post('/bookings/:id/messages', checkAuth, fieldsAudioImage, booking.sendMessage);
router.post('/bookings/:id/offers', checkAuth, fieldsAudioImage, booking.makeOffer);
router.post('/bookings/:id/offers/:messageId/agree', checkAuth, booking.agreeOffer);
router.post('/bookings/:id/confirm', checkAuth, checkRole('customer'), booking.confirmBooking);
router.post('/bookings/:id/status', checkAuth, checkRole('worker'), booking.updateStatus);
router.post('/bookings/:id/decline', checkAuth, checkRole('worker'), booking.declineBooking);
router.post('/bookings/:id/cancel', checkAuth, checkRole('customer'), booking.cancelBooking);

module.exports = router;
