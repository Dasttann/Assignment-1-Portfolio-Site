const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  firstname: { type: String, required: true, trim: true },
  lastname: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  completion: { type: Date },
  description: { type: String, default: '' }
}, { timestamps: true });
module.exports = mongoose.model('Qualification', schema);
