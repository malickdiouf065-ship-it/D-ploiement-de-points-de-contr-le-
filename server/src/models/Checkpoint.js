const mongoose = require('mongoose');

const checkpointSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, trim: true, maxlength: 1000 },
  status: { type: String, enum: ['À faire', 'En cours', 'Terminé'], default: 'À faire' },
  order: { type: Number, required: true, min: 1 }
}, { timestamps: true });

module.exports = mongoose.models.Checkpoint || mongoose.model('Checkpoint', checkpointSchema);
