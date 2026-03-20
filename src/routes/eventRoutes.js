const router = require('express').Router();
const { listEvents, createEvent } = require('../controllers/eventController');
const { validateCreateEvent } = require('../middlewares/validate');
const { asyncHandler } = require('../middlewares/errorHandler');

router.get('/', asyncHandler(listEvents));
router.post('/', validateCreateEvent, asyncHandler(createEvent));

module.exports = router;
