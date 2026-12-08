import { z } from 'zod';
import { ENQUIRY_STATUSES } from '../models/Enquiry.js';

function sanitizeSingleLine(value) {
  if (typeof value !== 'string') return '';
  // Strip C0 control chars and collapse excessive whitespace without HTML-encoding quotes
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim();
}

function sanitizeMultiline(value) {
  if (typeof value !== 'string') return '';
  // Preserve intentional line breaks while stripping unsafe control bytes
  return value
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
}

export const createEnquirySchema = z.object({
  name: z
    .string({ required_error: 'Name is required', invalid_type_error: 'Name must be text' })
    .transform(sanitizeSingleLine)
    .refine((val) => val.length >= 1, 'Please enter your full name.')
    .refine((val) => val.length <= 120, 'Name must be 120 characters or fewer.'),
  email: z
    .string({ required_error: 'Email is required', invalid_type_error: 'Email must be text' })
    .trim()
    .min(1, 'Please enter your email address.')
    .max(254, 'Email must be 254 characters or fewer.')
    .email('Please enter a valid email address.')
    .transform((value) => value.toLowerCase()),
  phone: z
    .string()
    .optional()
    .default('')
    .transform(sanitizeSingleLine)
    .refine((val) => val.length <= 30, 'Phone number must be 30 characters or fewer.'),
  subject: z
    .string({ required_error: 'Subject is required', invalid_type_error: 'Subject must be text' })
    .transform(sanitizeSingleLine)
    .refine((val) => val.length >= 1, 'Please enter a subject for your enquiry.')
    .refine((val) => val.length <= 200, 'Subject must be 200 characters or fewer.'),
  message: z
    .string({ required_error: 'Message is required', invalid_type_error: 'Message must be text' })
    .transform(sanitizeMultiline)
    .refine((val) => val.length >= 1, 'Please enter your message.')
    .refine((val) => val.length <= 5000, 'Message must be 5000 characters or fewer.'),
});

export const updateEnquiryStatusSchema = z.object({
  status: z.enum(ENQUIRY_STATUSES, {
    errorMap: () => ({
      message: `Status must be one of: ${ENQUIRY_STATUSES.join(', ')}`,
    }),
  }),
});

export function rejectHoneypot(req, res, next) {
  const trapValue = req.body?.companyWebsite ?? req.body?.website ?? '';
  if (typeof trapValue === 'string' && trapValue.trim() !== '') {
    return res.status(400).json({
      success: false,
      error: {
        code: 'SPAM_DETECTED',
        message: 'Unable to process this submission automatically.',
      },
    });
  }

  return next();
}
