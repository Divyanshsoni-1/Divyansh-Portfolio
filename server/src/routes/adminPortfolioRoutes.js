import { Router } from 'express';
import { getAdminAnalyticsOverview } from '../controllers/analyticsController.js';
import { getAdminDashboardStats } from '../controllers/dashboardController.js';
import {
  createAdminPhoto,
  deleteAdminPhoto,
  listAdminPhotos,
  reorderAdminPhotos,
  updateAdminPhoto,
} from '../controllers/photoController.js';
import {
  createSkillCategory,
  createSkillItem,
  deleteSkillCategory,
  deleteSkillItem,
  experienceController,
  getAdminSettings,
  listAdminSkills,
  socialProjectController,
  techProjectController,
  updateAdminSettings,
  updateSkillCategory,
  updateSkillItem,
  videoProjectController,
} from '../controllers/portfolioItemsController.js';
import { requireAdmin, requireAuth } from '../middleware/authMiddleware.js';
import { getMediaStorageCapabilities } from '../services/mediaStorageService.js';
import { validateBody } from '../validators/authValidators.js';
import {
  experienceSchema,
  experienceUpdateSchema,
  photoBodySchema,
  photoUpdateSchema,
  reorderSchema,
  skillCategorySchema,
  skillCategoryUpdateSchema,
  skillSchema,
  skillUpdateSchema,
  socialProjectSchema,
  socialProjectUpdateSchema,
  techProjectSchema,
  techProjectUpdateSchema,
  videoProjectSchema,
  videoProjectUpdateSchema,
  websiteSettingsSchema,
} from '../validators/cmsValidators.js';

const adminPortfolioRoutes = Router();

adminPortfolioRoutes.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

adminPortfolioRoutes.use(requireAuth, requireAdmin);

// Dashboard stats, analytics & media capabilities
adminPortfolioRoutes.get('/dashboard', getAdminDashboardStats);
adminPortfolioRoutes.get('/analytics/overview', getAdminAnalyticsOverview);
adminPortfolioRoutes.get('/media/status', (_req, res) => {
  res.status(200).json({
    success: true,
    mediaCapabilities: getMediaStorageCapabilities(),
  });
});

// Photography CMS
adminPortfolioRoutes.get('/photos', listAdminPhotos);
adminPortfolioRoutes.post('/photos', validateBody(photoBodySchema), createAdminPhoto);
adminPortfolioRoutes.patch('/photos/reorder', validateBody(reorderSchema), reorderAdminPhotos);
adminPortfolioRoutes.patch('/photos/:id', validateBody(photoUpdateSchema), updateAdminPhoto);
adminPortfolioRoutes.delete('/photos/:id', deleteAdminPhoto);

// Social Media CMS
adminPortfolioRoutes.get('/social-projects', socialProjectController.listAdmin);
adminPortfolioRoutes.post('/social-projects', validateBody(socialProjectSchema), socialProjectController.createAdmin);
adminPortfolioRoutes.patch('/social-projects/reorder', validateBody(reorderSchema), socialProjectController.reorderAdmin);
adminPortfolioRoutes.patch('/social-projects/:id', validateBody(socialProjectUpdateSchema), socialProjectController.updateAdmin);
adminPortfolioRoutes.delete('/social-projects/:id', socialProjectController.deleteAdmin);

// Videography CMS
adminPortfolioRoutes.get('/videos', videoProjectController.listAdmin);
adminPortfolioRoutes.post('/videos', validateBody(videoProjectSchema), videoProjectController.createAdmin);
adminPortfolioRoutes.patch('/videos/reorder', validateBody(reorderSchema), videoProjectController.reorderAdmin);
adminPortfolioRoutes.patch('/videos/:id', validateBody(videoProjectUpdateSchema), videoProjectController.updateAdmin);
adminPortfolioRoutes.delete('/videos/:id', videoProjectController.deleteAdmin);

// Tech Projects CMS
adminPortfolioRoutes.get('/tech-projects', techProjectController.listAdmin);
adminPortfolioRoutes.post('/tech-projects', validateBody(techProjectSchema), techProjectController.createAdmin);
adminPortfolioRoutes.patch('/tech-projects/reorder', validateBody(reorderSchema), techProjectController.reorderAdmin);
adminPortfolioRoutes.patch('/tech-projects/:id', validateBody(techProjectUpdateSchema), techProjectController.updateAdmin);
adminPortfolioRoutes.delete('/tech-projects/:id', techProjectController.deleteAdmin);

// Experience CMS
adminPortfolioRoutes.get('/experience', experienceController.listAdmin);
adminPortfolioRoutes.post('/experience', validateBody(experienceSchema), experienceController.createAdmin);
adminPortfolioRoutes.patch('/experience/reorder', validateBody(reorderSchema), experienceController.reorderAdmin);
adminPortfolioRoutes.patch('/experience/:id', validateBody(experienceUpdateSchema), experienceController.updateAdmin);
adminPortfolioRoutes.delete('/experience/:id', experienceController.deleteAdmin);

// Skills & Skill Categories CMS
adminPortfolioRoutes.get('/skills', listAdminSkills);
adminPortfolioRoutes.post('/skill-categories', validateBody(skillCategorySchema), createSkillCategory);
adminPortfolioRoutes.patch('/skill-categories/:id', validateBody(skillCategoryUpdateSchema), updateSkillCategory);
adminPortfolioRoutes.delete('/skill-categories/:id', deleteSkillCategory);
adminPortfolioRoutes.post('/skills', validateBody(skillSchema), createSkillItem);
adminPortfolioRoutes.patch('/skills/:id', validateBody(skillUpdateSchema), updateSkillItem);
adminPortfolioRoutes.delete('/skills/:id', deleteSkillItem);

// Website Settings CMS
adminPortfolioRoutes.get('/settings', getAdminSettings);
adminPortfolioRoutes.put('/settings', validateBody(websiteSettingsSchema), updateAdminSettings);

export default adminPortfolioRoutes;
