import mongoose from 'mongoose';
import { getDatabaseStatus } from '../config/database.js';
import { ENQUIRY_STATUSES, Enquiry } from '../models/Enquiry.js';

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function ensureDatabaseAvailable(res) {
  if (getDatabaseStatus().status !== 'connected') {
    res.status(503).json({
      success: false,
      error: {
        code: 'SERVICE_UNAVAILABLE',
        message: 'Enquiry service is temporarily unavailable',
      },
    });
    return false;
  }
  return true;
}

export async function createPublicEnquiry(req, res, next) {
  try {
    if (!ensureDatabaseAvailable(res)) return;

    const { name, email, phone, subject, message } = req.validatedBody;

    const created = await Enquiry.create({
      name,
      email,
      phone,
      subject,
      message,
      status: 'New',
    });

    return res.status(201).json({
      success: true,
      enquiry: {
        id: String(created._id),
        name: created.name,
        email: created.email,
        subject: created.subject,
        status: created.status,
        createdAt: created.createdAt,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function listAdminEnquiries(req, res, next) {
  try {
    if (!ensureDatabaseAvailable(res)) return;

    const rawStatus = typeof req.query.status === 'string' ? req.query.status.trim() : '';
    const rawSearch = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';

    const query = Enquiry.find();

    if (rawStatus && rawStatus !== 'All') {
      if (!ENQUIRY_STATUSES.includes(rawStatus)) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_STATUS_FILTER',
            message: `Invalid status filter. Expected one of: All, ${ENQUIRY_STATUSES.join(', ')}`,
          },
        });
      }
      query.where('status').equals(rawStatus);
    }

    if (rawSearch) {
      const pattern = new RegExp(escapeRegExp(rawSearch), 'i');
      query.or([
        { name: pattern },
        { email: pattern },
        { subject: pattern },
        { message: pattern },
      ]);
    }

    const [docs, countsRaw] = await Promise.all([
      query.sort({ createdAt: -1 }).exec(),
      Enquiry.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

    const counts = {
      All: 0,
      New: 0,
      Contacted: 0,
      Replied: 0,
      Archived: 0,
    };

    for (const row of countsRaw) {
      if (row?._id && Object.hasOwn(counts, row._id)) {
        counts[row._id] = row.count;
        counts.All += row.count;
      }
    }

    return res.status(200).json({
      success: true,
      enquiries: docs.map((doc) => doc.toSafeJSON()),
      counts,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminEnquiryById(req, res, next) {
  try {
    if (!ensureDatabaseAvailable(res)) return;

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_ENQUIRY_ID',
          message: 'Invalid enquiry identifier',
        },
      });
    }

    const doc = await Enquiry.findById(id);
    if (!doc) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'ENQUIRY_NOT_FOUND',
          message: 'Enquiry not found',
        },
      });
    }

    return res.status(200).json({
      success: true,
      enquiry: doc.toSafeJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateAdminEnquiryStatus(req, res, next) {
  try {
    if (!ensureDatabaseAvailable(res)) return;

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_ENQUIRY_ID',
          message: 'Invalid enquiry identifier',
        },
      });
    }

    const { status } = req.validatedBody;
    const updated = await Enquiry.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'ENQUIRY_NOT_FOUND',
          message: 'Enquiry not found',
        },
      });
    }

    return res.status(200).json({
      success: true,
      enquiry: updated.toSafeJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteAdminEnquiry(req, res, next) {
  try {
    if (!ensureDatabaseAvailable(res)) return;

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_ENQUIRY_ID',
          message: 'Invalid enquiry identifier',
        },
      });
    }

    const deleted = await Enquiry.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'ENQUIRY_NOT_FOUND',
          message: 'Enquiry not found',
        },
      });
    }

    return res.status(200).json({
      success: true,
      deletedId: String(deleted._id),
    });
  } catch (err) {
    return next(err);
  }
}
