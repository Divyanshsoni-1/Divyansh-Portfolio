import { Router } from 'express';
import {
  deleteAdminEnquiry,
  getAdminEnquiryById,
  listAdminEnquiries,
  updateAdminEnquiryStatus,
} from '../controllers/enquiryController.js';
import { requireAdmin, requireAuth } from '../middleware/authMiddleware.js';
import { validateBody } from '../validators/authValidators.js';
import { updateEnquiryStatusSchema } from '../validators/enquiryValidators.js';

const adminEnquiryRoutes = Router();

adminEnquiryRoutes.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

adminEnquiryRoutes.use(requireAuth, requireAdmin);

adminEnquiryRoutes.get('/', listAdminEnquiries);
adminEnquiryRoutes.get('/:id', getAdminEnquiryById);
adminEnquiryRoutes.patch('/:id', validateBody(updateEnquiryStatusSchema), updateAdminEnquiryStatus);
adminEnquiryRoutes.delete('/:id', deleteAdminEnquiry);

export default adminEnquiryRoutes;
