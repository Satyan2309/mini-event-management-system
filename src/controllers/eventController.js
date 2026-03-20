const { Op } = require('sequelize');
const { Event } = require('../models');

const listEvents = async (req, res) => {
  const events = await Event.findAll({
    where: { date: { [Op.gte]: new Date() } },
    order: [['date', 'ASC']]
  });
  res.json({ success: true, data: events });
};

const createEvent = async (req, res) => {
  const { title, description, date, total_capacity } = req.body;

  const event = await Event.create({
    title,
    description: description || null,
    date,
    total_capacity,
    remaining_tickets: total_capacity
  });

  res.status(201).json({ success: true, data: event });
};

module.exports = { listEvents, createEvent };
