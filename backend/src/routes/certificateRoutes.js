const express  = require('express');
const router   = express.Router();
const ctrl     = require('../controllers/certificateController');
const { protect, authorize } = require('../middleware/auth');
const { logAction } = require('../middleware/audit');

// Public verification — no auth
router.get('/verify/:number', ctrl.verifyCertificate);

// Protected routes
router.use(protect);
router.get('/',         authorize('admin', 'superadmin', 'clerk'), ctrl.getCertificates);
router.post('/',        authorize('clerk', 'admin', 'superadmin'), logAction('ISSUE', 'Certificate'), ctrl.issueCertificate);
router.patch('/:id/revoke', authorize('admin', 'superadmin'), logAction('REVOKE', 'Certificate'), ctrl.revokeCertificate);

module.exports = router;