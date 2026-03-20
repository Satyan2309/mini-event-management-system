const router = require('express').Router();
const { createBooking, getUserBookings, recordAttendance } = require('../controllers/bookingController');
const { validateCreateBooking, validateUserIdParam, validateAttendance } = require('../middlewares/validate');
const { asyncHandler } = require('../middlewares/errorHandler');

router.post('/bookings', validateCreateBooking, asyncHandler(createBooking));
router.get('/users/:id/bookings', validateUserIdParam, asyncHandler(getUserBookings));
router.post('/events/:id/attendance', validateAttendance, asyncHandler(recordAttendance));

module.exports = router;