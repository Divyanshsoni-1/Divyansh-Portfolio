import { Router } from 'express';
import { listPublicPhotos } from '../controllers/photoController.js';
import {
  experienceController,
  getPublicSettings,
  listPublicSkills,
  socialProjectController,
  techProjectController,
  videoProjectController,
} from '../controllers/portfolioItemsController.js';

const publicPortfolioRoutes = Router();

publicPortfolioRoutes.get('/photography', listPublicPhotos);
publicPortfolioRoutes.get('/social-media', socialProjectController.listPublic);
publicPortfolioRoutes.get('/videography', videoProjectController.listPublic);
publicPortfolioRoutes.get('/tech', techProjectController.listPublic);
publicPortfolioRoutes.get('/experience', experienceController.listPublic);
publicPortfolioRoutes.get('/skills', listPublicSkills);
publicPortfolioRoutes.get('/settings', getPublicSettings);

export default publicPortfolioRoutes;
