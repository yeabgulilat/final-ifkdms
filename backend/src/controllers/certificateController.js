const Certificate = require('../models/Certificate');
const SystemSettings = require('../models/SystemSettings');
// Generate a unique certificate number
const { randomBytes } = require('crypto');

function generateCertNum(type) {
  const prefix = { birth:'BIR', death:'DTH', residency:'RES', marriage:'MAR', divorce:'DIV', migration:'MIG' }[type] || 'CERT';
  const year   = new Date().getFullYear();
  const rand   = randomBytes(4).toString('hex').toUpperCase();
  return `${prefix}-${year}-${rand}`;
}
// POST /api/certificates
exports.issueCertificate = async (req, res) => {
  try {
    const { requestId, marriageId, divorceId, migrationId, type, residentId, residentName, kebele, data } = req.body;

    if (!residentName) {
      return res.status(400).json({ message: 'Resident name is required.' });
    }

    // Check if already issued for this request
    const queryCond = [
      requestId    ? { requestId }    : null,
      marriageId   ? { marriageId }   : null,
      divorceId    ? { divorceId }    : null,
      migrationId  ? { migrationId }  : null,
    ].filter(Boolean);

    if (queryCond.length > 0) {
      const existing = await Certificate.findOne({ $or: queryCond });
      if (existing) {
        return res.json({ success: true, data: existing, alreadyIssued: true });
      }
    }

    const settings = await SystemSettings.findOne().lean();
    const signedAt = new Date();
    const digitalSignature = {
      officerName:  req.user.name,
      officerTitle: settings?.registrarName || 'Authorized Kebele Registrar',
      licenseId:    settings?.registrarLicense || '',
      signedAt,
    };

    const cert = await Certificate.create({
      certificateNumber: generateCertNum(type),
      type, requestId, marriageId, divorceId, migrationId,
      residentId, residentName,
      kebele: kebele || '03',
      issuedBy:     req.user._id,
      issuedByName: req.user.name,
      data: { ...(data || {}), digitalSignature },
      digitalSignature,
    });

    res.status(201).json({ success: true, data: cert });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/certificates — list (admin/superadmin)
exports.getCertificates = async (req, res) => {
  try {
    const { type, status, residentId } = req.query;
    const filter = {};
    if (type)       filter.type       = type;
    if (status)     filter.status     = status;
    if (residentId) filter.residentId = residentId;

    const certs = await Certificate.find(filter)
      .populate('issuedBy', 'name')
      .populate('residentId', 'fullName')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: certs });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/certificates/verify/:number — PUBLIC, no auth needed
exports.verifyCertificate = async (req, res) => {
  try {
    const cert = await Certificate.findOne({ certificateNumber: req.params.number })
      .populate('issuedBy', 'name')
      .populate('residentId', 'fullName kebele');

    if (!cert) {
      return res.status(404).json({ valid: false, message: 'Certificate not found.' });
    }

    res.json({
      valid:  cert.status === 'valid',
      status: cert.status,
      data: {
        certificateNumber: cert.certificateNumber,
        type:        cert.type,
        residentName:cert.residentName,
        issuedByName:cert.issuedByName,
        issuedAt:    cert.issuedAt,
        kebele:      cert.kebele,
        digitalSignature: cert.digitalSignature,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/certificates/:id/revoke
exports.revokeCertificate = async (req, res) => {
  try {
    const { revokeReason } = req.body;
    const cert = await Certificate.findByIdAndUpdate(
      req.params.id,
      { status: 'revoked', revokedBy: req.user._id, revokedAt: new Date(), revokeReason: revokeReason || '' },
      { new: true }
    );
    if (!cert) return res.status(404).json({ message: 'Certificate not found.' });
    res.json({ success: true, data: cert });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};