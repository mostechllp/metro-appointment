const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const Submission = require('../models/Submission');
const auth = require('../middleware/auth');

// GET all events (Admin)
router.get('/', auth, async (req, res) => {
  try {
    const events = await Event.find().sort({ date: -1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST create a new event (Admin)
router.post('/', auth, async (req, res) => {
  try {
    const { title, meetingLink, location, eventType, date, durationMinutes } = req.body;

    const type = eventType || 'online';

    // Core fields always required
    if (!title || !date || !durationMinutes) {
      return res.status(400).json({ message: 'Title, date and duration are required' });
    }

    // Conditional validation
    if (type === 'online') {
      if (!meetingLink) {
        return res.status(400).json({ message: 'Meeting link is required for online events' });
      }
      if (!/^https?:\/\//.test(meetingLink)) {
        return res.status(400).json({ message: 'Meeting link must start with http:// or https://' });
      }
    } else if (type === 'offline') {
      if (!location) {
        return res.status(400).json({ message: 'Location is required for offline events' });
      }
    }

    const newEvent = new Event({
      title,
      eventType: type,
      meetingLink: type === 'online' ? meetingLink : '',
      location: type === 'offline' ? location : '',
      date: new Date(date),
      durationMinutes
    });
    await newEvent.save();
    res.status(201).json(newEvent);
  } catch (err) {
    console.error('Create event error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// UPDATE an event
router.put('/:id', auth, async (req, res) => {
  try {
    const { title, meetingLink, location, eventType, date, durationMinutes } = req.body;

    const type = eventType || 'online';

    if (!title || !date || !durationMinutes) {
      return res.status(400).json({ message: 'Title, date and duration are required' });
    }

    if (type === 'online') {
      if (!meetingLink) {
        return res.status(400).json({ message: 'Meeting link is required for online events' });
      }
      if (!/^https?:\/\//.test(meetingLink)) {
        return res.status(400).json({ message: 'Meeting link must start with http:// or https://' });
      }
    } else if (type === 'offline') {
      if (!location) {
        return res.status(400).json({ message: 'Location is required for offline events' });
      }
    }

    const updatedEvent = await Event.findByIdAndUpdate(
      req.params.id,
      {
        title,
        eventType: type,
        meetingLink: type === 'online' ? meetingLink : '',
        location: type === 'offline' ? location : '',
        date: new Date(date),
        durationMinutes
      },
      { new: true, runValidators: true }
    );

    if (!updatedEvent) return res.status(404).json({ message: 'Event not found' });
    res.json(updatedEvent);
  } catch (err) {
    console.error('Update event error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE an event (and its registrations)
router.delete('/:id', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    await Submission.deleteMany({ eventId: event._id });
    await Event.findByIdAndDelete(req.params.id);

    res.json({ message: 'Event and its registrations deleted successfully' });
  } catch (err) {
    console.error('Delete event error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;