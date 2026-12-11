const express = require('express');
const {
  getAllLeads,
  getLeadById,
  createLead,
  updateLead,
  updateLeadStatus,
  deleteLead,
  getStats,
} = require('../controllers/leadsController');
const {
  validateIdParam,
  validateLeadPayload,
  validateStatusPayload,
} = require('../middleware/validation');

const router = express.Router();

router.get('/stats', getStats);

router.get('/leads', getAllLeads);
router.get('/leads/:id', validateIdParam, getLeadById);
router.post('/leads', validateLeadPayload, createLead);
router.put('/leads/:id', validateIdParam, validateLeadPayload, updateLead);
router.patch('/leads/:id/status', validateIdParam, validateStatusPayload, updateLeadStatus);
router.delete('/leads/:id', validateIdParam, deleteLead);

module.exports = router;
