const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
  residentId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Resident', required: true },
  residentName: { type: String, required: true },
  type:         { type: String, enum: ['birth', 'death', 'residency', 'marriage', 'divorce', 'migration'], required: true },
  purpose:      { type: String, default: '' },
  status:       { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  reviewNote:   { type: String, default: '' },
  reviewedBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  reviewedAt:   { type: Date, default: null },
  preferredAppointmentDate: { type: String, default: '' },
  // Add field to each schema
isDeleted:  { type: Boolean, default: false },
deletedAt:  { type: Date,    default: null  },
deletedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

  

  // Birth-specific
  childName:    { type: String, default: '' },
  dateOfBirth:  { type: String, default: '' },
  placeOfBirth: { type: String, default: '' },
  childGender:  { type: String, default: '' },

  // Death-specific
  deceasedName: { type: String, default: '' },
  dateOfDeath:  { type: String, default: '' },
  placeOfDeath: { type: String, default: '' },
  causeOfDeath: { type: String, default: '' },

  additionalInfo: { type: String, default: '' },

  // Migration-specific
  fromLocation:   { type: String, default: '' },
  toLocation:     { type: String, default: '' },
  migrationDate:  { type: String, default: '' },

  // Uploaded document filenames
  documents: {
    mainDocument:         { type: String, default: '' },
    parentOrApplicantId:  { type: String, default: '' },
    marriageCertificate:  { type: String, default: '' },
    otherDocument:        { type: String, default: '' },
  },
}, { timestamps: true });
// Add after schema definition, before module.exports
requestSchema.pre(/^find/, function(next) {
  if (!this.getOptions().includeDeleted) {
    this.where({ isDeleted: false });
  }
  next();
});

requestSchema.index({ status: 1 });
  requestSchema.index({ residentId: 1 });
  requestSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Request', requestSchema);