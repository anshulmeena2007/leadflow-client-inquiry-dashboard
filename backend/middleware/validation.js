const VALID_STATUSES = ['New', 'Contacted', 'In Progress', 'Converted', 'Rejected'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function sanitizeText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function validateIdParam(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      error: 'Invalid lead ID',
      message: 'Lead ID must be a positive integer.',
    });
  }
  req.leadId = id;
  return next();
}

function validateLeadPayload(req, res, next) {
  const body = req.body || {};
  const errors = {};

  const full_name = sanitizeText(body.full_name);
  const email = sanitizeText(body.email).toLowerCase();
  const phone = sanitizeText(body.phone);
  const company = sanitizeText(body.company);
  const service = sanitizeText(body.service);
  const subject = sanitizeText(body.subject);
  const message = sanitizeText(body.message);
  const status = body.status !== undefined ? sanitizeText(body.status) : 'New';

  if (!full_name) {
    errors.full_name = 'Full name is required.';
  } else if (full_name.length < 2 || full_name.length > 120) {
    errors.full_name = 'Full name must be between 2 and 120 characters.';
  }

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email) || email.length > 160) {
    errors.email = 'Please provide a valid email address.';
  }

  const digitsOnly = phone.replace(/\D/g, '');
  if (!phone) {
    errors.phone = 'Phone number is required.';
  } else if (digitsOnly.length < 7 || phone.length > 30) {
    errors.phone = 'Please provide a valid phone number (at least 7 digits).';
  }

  if (company.length > 120) {
    errors.company = 'Company name must not exceed 120 characters.';
  }

  if (service.length > 100) {
    errors.service = 'Service name must not exceed 100 characters.';
  }

  if (subject.length > 200) {
    errors.subject = 'Inquiry subject must not exceed 200 characters.';
  }

  if (!message) {
    errors.message = 'Inquiry message is required.';
  } else if (message.length < 5 || message.length > 3000) {
    errors.message = 'Inquiry message must be between 5 and 3000 characters.';
  }

  if (!VALID_STATUSES.includes(status)) {
    errors.status = `Status must be one of: ${VALID_STATUSES.join(', ')}.`;
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      error: 'Validation failed',
      message: Object.values(errors)[0],
      details: errors,
    });
  }

  req.validatedLead = {
    full_name,
    email,
    phone,
    company,
    service,
    subject,
    message,
    status,
  };

  return next();
}

function validateStatusPayload(req, res, next) {
  const status = sanitizeText(req.body?.status);

  if (!status || !VALID_STATUSES.includes(status)) {
    return res.status(400).json({
      error: 'Validation failed',
      message: `Status must be one of: ${VALID_STATUSES.join(', ')}.`,
      details: {
        status: `Status must be one of: ${VALID_STATUSES.join(', ')}.`,
      },
    });
  }

  req.validatedStatus = status;
  return next();
}

module.exports = {
  VALID_STATUSES,
  validateIdParam,
  validateLeadPayload,
  validateStatusPayload,
};
