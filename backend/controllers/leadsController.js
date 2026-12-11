const { queryAll, queryOne, execute } = require('../database/db');

function buildLeadFilters({ search, status, service }) {
  const conditions = [];
  const params = [];

  if (status && status !== 'All') {
    conditions.push('status = ?');
    params.push(status);
  }

  if (service && service !== 'All') {
    conditions.push('service = ?');
    params.push(service);
  }

  if (search && search.trim()) {
    const term = `%${search.trim().toLowerCase()}%`;
    const numericCandidate = search.trim().replace(/^#?LD-0*/i, '');
    if (/^\d+$/.test(numericCandidate)) {
      conditions.push(`(
        CAST(id AS TEXT) LIKE ? OR
        LOWER(full_name) LIKE ? OR
        LOWER(email) LIKE ? OR
        LOWER(phone) LIKE ? OR
        LOWER(company) LIKE ? OR
        LOWER(service) LIKE ? OR
        LOWER(subject) LIKE ?
      )`);
      params.push(`%${numericCandidate}%`, term, term, term, term, term, term);
    } else {
      conditions.push(`(
        LOWER(full_name) LIKE ? OR
        LOWER(email) LIKE ? OR
        LOWER(phone) LIKE ? OR
        LOWER(company) LIKE ? OR
        LOWER(service) LIKE ? OR
        LOWER(subject) LIKE ?
      )`);
      params.push(term, term, term, term, term, term);
    }
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return { whereClause, params };
}

function getOrderByClause(sort) {
  switch (sort) {
    case 'oldest':
      return 'ORDER BY datetime(created_at) ASC, id ASC';
    case 'name_asc':
      return 'ORDER BY LOWER(full_name) ASC, id DESC';
    case 'name_desc':
      return 'ORDER BY LOWER(full_name) DESC, id DESC';
    case 'newest':
    default:
      return 'ORDER BY datetime(created_at) DESC, id DESC';
  }
}

function getAllLeads(req, res, next) {
  try {
    const { search = '', status = 'All', service = 'All', sort = 'newest' } = req.query;
    const { whereClause, params } = buildLeadFilters({ search, status, service });
    const orderByClause = getOrderByClause(sort);

    const hasPagination = req.query.page !== undefined || req.query.limit !== undefined;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));

    const totalRow = queryOne(`SELECT COUNT(*) AS total FROM leads ${whereClause}`, params);
    const total = totalRow ? totalRow.total : 0;

    let leads;
    if (hasPagination) {
      const offset = (page - 1) * limit;
      leads = queryAll(
        `SELECT * FROM leads ${whereClause} ${orderByClause} LIMIT ? OFFSET ?`,
        [...params, limit, offset]
      );
    } else {
      leads = queryAll(`SELECT * FROM leads ${whereClause} ${orderByClause}`, params);
    }

    const serviceRows = queryAll(
      "SELECT DISTINCT service FROM leads WHERE service IS NOT NULL AND TRIM(service) != '' ORDER BY service ASC"
    );

    return res.status(200).json({
      data: leads,
      meta: {
        total,
        page: hasPagination ? page : 1,
        limit: hasPagination ? limit : total || leads.length,
        totalPages: hasPagination ? Math.max(1, Math.ceil(total / limit)) : 1,
        services: serviceRows.map((row) => row.service),
      },
    });
  } catch (err) {
    return next(err);
  }
}

function getLeadById(req, res, next) {
  try {
    const lead = queryOne('SELECT * FROM leads WHERE id = ?', [req.leadId]);
    if (!lead) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Lead with ID ${req.leadId} was not found.`,
      });
    }

    return res.status(200).json({ data: lead });
  } catch (err) {
    return next(err);
  }
}

function createLead(req, res, next) {
  try {
    const { full_name, email, phone, company, service, subject, message, status } =
      req.validatedLead;
    const now = new Date().toISOString();

    const result = execute(
      `INSERT INTO leads (
        full_name, email, phone, company, service, subject, message, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [full_name, email, phone, company, service, subject, message, status, now, now]
    );

    const createdLead = queryOne('SELECT * FROM leads WHERE id = ?', [result.lastInsertRowid]);

    return res.status(201).json({
      message: 'Lead created successfully.',
      data: createdLead,
    });
  } catch (err) {
    return next(err);
  }
}

function updateLead(req, res, next) {
  try {
    const existing = queryOne('SELECT * FROM leads WHERE id = ?', [req.leadId]);
    if (!existing) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Lead with ID ${req.leadId} was not found.`,
      });
    }

    const { full_name, email, phone, company, service, subject, message, status } =
      req.validatedLead;
    const now = new Date().toISOString();

    execute(
      `UPDATE leads
       SET full_name = ?,
           email = ?,
           phone = ?,
           company = ?,
           service = ?,
           subject = ?,
           message = ?,
           status = ?,
           updated_at = ?
       WHERE id = ?`,
      [full_name, email, phone, company, service, subject, message, status, now, req.leadId]
    );

    const updatedLead = queryOne('SELECT * FROM leads WHERE id = ?', [req.leadId]);

    return res.status(200).json({
      message: 'Lead updated successfully.',
      data: updatedLead,
    });
  } catch (err) {
    return next(err);
  }
}

function updateLeadStatus(req, res, next) {
  try {
    const existing = queryOne('SELECT * FROM leads WHERE id = ?', [req.leadId]);
    if (!existing) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Lead with ID ${req.leadId} was not found.`,
      });
    }

    const now = new Date().toISOString();
    execute('UPDATE leads SET status = ?, updated_at = ? WHERE id = ?', [
      req.validatedStatus,
      now,
      req.leadId,
    ]);

    const updatedLead = queryOne('SELECT * FROM leads WHERE id = ?', [req.leadId]);

    return res.status(200).json({
      message: 'Lead status updated successfully.',
      data: updatedLead,
    });
  } catch (err) {
    return next(err);
  }
}

function deleteLead(req, res, next) {
  try {
    const existing = queryOne('SELECT * FROM leads WHERE id = ?', [req.leadId]);
    if (!existing) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Lead with ID ${req.leadId} was not found.`,
      });
    }

    execute('DELETE FROM leads WHERE id = ?', [req.leadId]);

    return res.status(200).json({
      message: 'Lead deleted successfully.',
      data: { id: req.leadId },
    });
  } catch (err) {
    return next(err);
  }
}

function getStats(req, res, next) {
  try {
    const summary = queryOne(`
      SELECT
        COUNT(*) AS totalLeads,
        SUM(CASE WHEN status = 'New' THEN 1 ELSE 0 END) AS newLeads,
        SUM(CASE WHEN status = 'Contacted' THEN 1 ELSE 0 END) AS contactedLeads,
        SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) AS inProgressLeads,
        SUM(CASE WHEN status = 'Converted' THEN 1 ELSE 0 END) AS convertedLeads,
        SUM(CASE WHEN status = 'Rejected' THEN 1 ELSE 0 END) AS rejectedLeads
      FROM leads
    `);

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const recentRow = queryOne(
      'SELECT COUNT(*) AS recentCount FROM leads WHERE datetime(created_at) >= datetime(?)',
      [sevenDaysAgo]
    );

    const byService = queryAll(`
      SELECT
        CASE WHEN TRIM(COALESCE(service, '')) = '' THEN 'General Inquiry' ELSE service END AS service,
        COUNT(*) AS count
      FROM leads
      GROUP BY 1
      ORDER BY count DESC
    `);

    const totalLeads = summary?.totalLeads || 0;
    const newLeads = summary?.newLeads || 0;
    const contactedLeads = summary?.contactedLeads || 0;
    const inProgressLeads = summary?.inProgressLeads || 0;
    const convertedLeads = summary?.convertedLeads || 0;
    const rejectedLeads = summary?.rejectedLeads || 0;
    const conversionRate =
      totalLeads > 0 ? Number(((convertedLeads / totalLeads) * 100).toFixed(1)) : 0;

    return res.status(200).json({
      data: {
        totalLeads,
        newLeads,
        contactedLeads,
        inProgressLeads,
        convertedLeads,
        rejectedLeads,
        conversionRate,
        recentLeadsCount: recentRow?.recentCount || 0,
        byService,
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getAllLeads,
  getLeadById,
  createLead,
  updateLead,
  updateLeadStatus,
  deleteLead,
  getStats,
};
