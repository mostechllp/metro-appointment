const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true }, // 👈 Link to Event
  name: { type: String, required: true },
  phone: { type: String, required: true },
  emirate: { type: String, required: true },
  emirateId: { 
    type: String, 
    required: false,
    trim: true,
    validate: {
      validator: function(v) {
        // Optional: if empty/undefined, pass. If provided, must match pattern.
        if (v === undefined || v === null || v === '') return true;
        // Adjust this regex to match your accepted ID format(s)
        // Example: 15-digit Emirates ID like "784-1990-1234567-1" or "784199012345671"
        return /^(784\d{12}|\d{3}-\d{4}-\d{7}-\d{1})$/.test(v);
      },
      message: 'Emirate ID must be 15 digits (e.g., 784199012345671) or formatted (784-1990-1234567-1)'
    }
  },
  email: { type: String, required: true }, // 👈 Make email required for certificates!
  attendance: {
    type: String,
    enum: ['attended', 'not-attended'],
    default: 'attended'
  },
  certificateSent: { type: Boolean, default: false }, // 👈 Track if this specific person got their cert
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Submission', submissionSchema);