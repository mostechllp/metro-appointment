const express = require('express');
const router = express.Router();
const Submission = require('../models/Submission');
const Event = require('../models/Event');

// Create new submission (public)
router.post('/', async (req, res) => {
  try {
    const { eventId, name, phone, emirate, emirateId, address, email } = req.body;

    const phoneRegex = /^\+971\d{9}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json({ message: 'Invalid phone number. Format: +971XXXXXXXXX' });
    }

    if (!name || !emirate || !eventId || !email) {
      return res.status(400).json({ message: 'Name, Email, Emirate, and Event are required' });
    }

    // 👇 Validate emirateId only if provided (it's optional)
    if (emirateId && emirateId.trim() !== '') {
      const emirateIdRegex = /^(784\d{12}|\d{3}-\d{4}-\d{7}-\d{1})$/;
      if (!emirateIdRegex.test(emirateId.trim())) {
        return res.status(400).json({ 
          message: 'Invalid Emirate ID. Use 15 digits (e.g., 784199012345671) or format 784-1990-1234567-1' 
        });
      }
    }

    const submission = new Submission({ 
      eventId, name, phone, emirate, 
      emirateId: emirateId?.trim() || undefined, // 👈 omit if empty
      address, email 
    });
    await submission.save();

    const populatedSubmission = await Submission.findById(submission._id).populate('eventId');
    res.status(201).json({ message: 'Submission created', submission: populatedSubmission });
  } catch (err) {
    console.error(err);
    // Surface Mongoose validation errors nicely
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// Get active events for the public registration form dropdown
router.get('/active-events', async (req, res) => {
  try {
    const events = await Event.find({ status: { $in: ['upcoming', 'ongoing'] } }).sort({ date: 1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;