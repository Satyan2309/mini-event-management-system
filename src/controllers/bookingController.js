const { nanoid } = require('nanoid');
const { sequelize, Booking, Event, User, EventAttendance } = require('../models');

const createBooking = async (req, res) => {
  const { user_id, event_id } = req.body;

  const result = await sequelize.transaction(async (t) => {
    const user = await User.findByPk(user_id, { transaction: t });
    if (!user) {
      const err = new Error('User not found');
      err.statusCode = 404;
      throw err;
    }

    // SELECT ... FOR UPDATE locks this row so concurrent requests queue up
    const event = await Event.findOne({
      where: { id: event_id },
      lock: t.LOCK.UPDATE,
      transaction: t
    });

    if (!event) {
      const err = new Error('Event not found');
      err.statusCode = 404;
      throw err;
    }

    if (new Date(event.date) < new Date()) {
      const err = new Error('Cannot book tickets for a past event');
      err.statusCode = 400;
      throw err;
    }

    if (event.remaining_tickets <= 0) {
      const err = new Error('No tickets available for this event');
      err.statusCode = 409;
      throw err;
    }

    const existingBooking = await Booking.findOne({
      where: { user_id, event_id },
      transaction: t
    });

    if (existingBooking) {
      const err = new Error('User has already booked this event');
      err.statusCode = 409;
      throw err;
    }

    await event.decrement('remaining_tickets', { by: 1, transaction: t });

    const booking_code = nanoid(10).toUpperCase();

    const booking = await Booking.create({
      user_id,
      event_id,
      booking_date: new Date(),
      booking_code
    }, { transaction: t });

    return { booking, event, user };
  });

  res.status(201).json({
    success: true,
    message: 'Ticket booked successfully',
    data: {
      booking_id: result.booking.id,
      booking_code: result.booking.booking_code,
      booking_date: result.booking.booking_date,
      event: {
        id: result.event.id,
        title: result.event.title,
        date: result.event.date
      },
      user: {
        id: result.user.id,
        name: result.user.name,
        email: result.user.email
      }
    }
  });
};

const getUserBookings = async (req, res) => {
  const { id } = req.params;

  const user = await User.findByPk(id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  const bookings = await Booking.findAll({
    where: { user_id: id },
    include: [{ model: Event, as: 'event' }],
    order: [['booking_date', 'DESC']]
  });

  res.json({
    success: true,
    data: {
      user: { id: user.id, name: user.name, email: user.email },
      bookings
    }
  });
};

const recordAttendance = async (req, res) => {
  const { id: event_id } = req.params;
  const { code } = req.body;

  const event = await Event.findByPk(event_id);
  if (!event) {
    return res.status(404).json({ success: false, message: 'Event not found' });
  }

  const booking = await Booking.findOne({
    where: { booking_code: code, event_id },
    include: [{ model: User, as: 'user' }]
  });

  if (!booking) {
    return res.status(404).json({ success: false, message: 'Invalid booking code for this event' });
  }

  const alreadyCheckedIn = await EventAttendance.findOne({
    where: { booking_id: booking.id }
  });

  if (alreadyCheckedIn) {
    return res.status(409).json({
      success: false,
      message: 'Attendee already checked in',
      data: { entry_time: alreadyCheckedIn.entry_time }
    });
  }

  await EventAttendance.create({
    event_id: Number(event_id),
    booking_id: booking.id,
    user_id: booking.user_id,
    entry_time: new Date()
  });

  const totalBookings = await Booking.count({ where: { event_id } });

  res.status(201).json({
    success: true,
    message: 'Attendance recorded',
    data: {
      booking_code: code,
      attendee: {
        id: booking.user.id,
        name: booking.user.name,
        email: booking.user.email
      },
      event: { id: event.id, title: event.title },
      entry_time: new Date(),
      total_tickets_booked_for_event: totalBookings
    }
  });
};

module.exports = { createBooking, getUserBookings, recordAttendance };
