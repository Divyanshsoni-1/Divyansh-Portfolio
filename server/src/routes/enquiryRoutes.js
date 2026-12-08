import { Router } from 'express';
import { createPublicEnquiry } from '../controllers/enquiryController.js';
import { enquiryRateLimiter } from '../middleware/rateLimiter.js';
import { validateBody } from '../validators/authValidators.js';
import { createEnquirySchema, rejectHoneypot } from '../validators/enquiryValidators.js';

const enquiryRoutes = Router();

enquiryRoutes.post(
  '/',
  enquiryRateLimiter,
  rejectHoneypot,
  validateBody(createEnquirySchema),
  createPublicEnquiry
);

export default enquiryRoutes;
