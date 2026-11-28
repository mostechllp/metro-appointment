const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  meetingLink: { type: String, required: false, default: '' }, // 👈 no longer required
  location: { type: String, required: false, default: '' },    // 👈 for offline events
  eventType: { 
    type: String, 
    enum: ['online', 'offline'], 
    default: 'online' 
  },
  date: { type: Date, required: true },
  durationMinutes: { type: Number, required: true, default: 60 },
  status: { 
    type: String, 
    enum: ['upcoming', 'ongoing', 'completed'], 
    default: 'upcoming' 
  },
  certificatesSent: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Event', eventSchema);