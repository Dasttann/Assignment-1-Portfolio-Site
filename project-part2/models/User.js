const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  password: { type: String, required: true, minlength: 8 },
  role: { type: String, enum: ['user','admin'], default: 'user' }
}, { timestamps: true });
schema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10); next();
});
schema.methods.comparePassword = function(candidate) { return bcrypt.compare(candidate, this.password); };
schema.methods.toJSON = function() { const obj=this.toObject(); delete obj.password; return obj; };
module.exports = mongoose.model('User', schema);
