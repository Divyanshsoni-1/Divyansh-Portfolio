import { Enquiry } from '../models/Enquiry.js';
import { Experience } from '../models/Experience.js';
import { Photo } from '../models/Photo.js';
import { Skill } from '../models/Skill.js';
import { SocialProject } from '../models/SocialProject.js';
import { TechProject } from '../models/TechProject.js';
import { VideoProject } from '../models/VideoProject.js';
import { getMediaStorageCapabilities } from '../services/mediaStorageService.js';
import { ensureDbConnected } from './cmsHelpers.js';

export async function getAdminDashboardStats(_req, res, next) {
  try {
    if (!ensureDbConnected(res)) return;

    const [
      totalEnquiries,
      newEnquiries,
      recentEnquiries,
      publishedPhotos,
      totalPhotos,
      publishedSocial,
      publishedTech,
      publishedVideos,
      totalExperiences,
      publishedSkills,
    ] = await Promise.all([
      Enquiry.countDocuments(),
      Enquiry.countDocuments().where('status').equals('New'),
      Enquiry.find().sort({ createdAt: -1 }).limit(4).exec(),
      Photo.countDocuments().where('published').equals(true),
      Photo.countDocuments(),
      SocialProject.countDocuments().where('published').equals(true),
      TechProject.countDocuments().where('published').equals(true),
      VideoProject.countDocuments().where('published').equals(true),
      Experience.countDocuments().where('published').equals(true),
      Skill.countDocuments().where('published').equals(true),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalEnquiries,
        newEnquiries,
        publishedPhotos,
        totalPhotos,
        publishedProjects: publishedSocial + publishedTech + publishedVideos,
        publishedSocial,
        publishedTech,
        publishedVideos,
        experienceEntries: totalExperiences,
        publishedSkills,
      },
      recentEnquiries: recentEnquiries.map((e) => e.toSafeJSON()),
      mediaCapabilities: getMediaStorageCapabilities(),
    });
  } catch (err) {
    return next(err);
  }
}
