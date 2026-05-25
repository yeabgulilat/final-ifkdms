const mongoose = require('mongoose');

const residentSchema = new mongoose.Schema({
  fullName:    { type: String, required: true, trim: true },
  fatherName:  { type: String, required: true, trim: true },
  motherName:  { type: String, required: true, trim: true },
  gender:      { type: String, enum: ['Male', 'Female'], required: true },
  dob:         { type: String, required: true },
  kebele:      { type: String, default: '03' },
  houseNo:     { type: String, default: '' },
  phone:       { type: String, default: '' },
  idNo:        { type: String, default: '' },
  status:      { type: String, enum: ['active', 'inactive', 'pending'], default: 'active' },
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  registeredBy:{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  // Add field to each schema
isDeleted:  { type: Boolean, default: false },
deletedAt:  { type: Date,    default: null  },
deletedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
}, { timestamps: true });
// Add after schema definition, before module.exports
residentSchema.pre(/^find/, function(next) {
  if (!this.getOptions().includeDeleted) {
    this.where({ isDeleted: false });
  }
  next();
});

residentSchema.index({ kebele: 1 });
residentSchema.index({ status: 1 });
residentSchema.index({ idNo: 1 }, { sparse: true });
module.exports = mongoose.model('Resident', residentSchema);