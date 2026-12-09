import mongoose from 'mongoose';

const websiteSettingSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', required: true, trim: true },
    brandName: { type: String, default: 'DIVYANSH SONI', trim: true, maxlength: 100 },
    portfolioYear: { type: String, default: 'PORTFOLIO / 2026', trim: true, maxlength: 60 },
    locationLabel: { type: String, default: 'JAIPUR, INDIA', trim: true, maxlength: 100 },
    coordinatesLabel: {
      type: String,
      default: '26.9124° N · 75.7873° E',
      trim: true,
      maxlength: 80,
    },
    heroRoles: {
      type: [String],
      default: ['PHOTOGRAPHER', 'DIGITAL CREATOR', 'DEVELOPER'],
    },
    heroHeadline: { type: String, default: 'CREATING VISUAL STORIES.', trim: true, maxlength: 180 },
    heroSubtitle: {
      type: String,
      default: 'Where unscripted frames, social culture, motion and intelligent code converge.',
      trim: true,
      maxlength: 400,
    },
    aboutLead: {
      type: String,
      default:
        "I'm a creative person exploring photography, social media, technology and new ways of telling stories—usually happiest when an idea involves both a lens and a screen.",
      trim: true,
      maxlength: 800,
    },
    aboutBioParagraphs: {
      type: [String],
      default: [],
    },
    availabilityText: {
      type: String,
      default:
        'Available for photography assignments, social media management, creative collaborations and technology discussions.',
      trim: true,
      maxlength: 500,
    },
    contactEmail: {
      type: String,
      default: 'divyanshsoni090@gmail.com',
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    contactPhone: { type: String, default: '+91 77370 56319', trim: true, maxlength: 40 },
    instagramHandle: { type: String, default: '@divyanshsonii__', trim: true, maxlength: 80 },
    instagramUrl: {
      type: String,
      default: 'https://www.instagram.com/divyanshsonii__/',
      trim: true,
      maxlength: 300,
    },
    capturesHandle: { type: String, default: '@divzz_captures', trim: true, maxlength: 80 },
    capturesUrl: {
      type: String,
      default: 'https://www.instagram.com/divzz_captures/',
      trim: true,
      maxlength: 300,
    },
    githubUrl: {
      type: String,
      default: 'https://github.com/Divyanshsoni-1',
      trim: true,
      maxlength: 300,
    },
    linkedinUrl: {
      type: String,
      default: '',
      trim: true,
      maxlength: 300,
    },
    seoTitle: {
      type: String,
      default: 'Divyansh Soni — Photography, Social Media, Videography & Tech',
      trim: true,
      maxlength: 160,
    },
    seoDescription: {
      type: String,
      default:
        'Portfolio of Divyansh Soni — photography archives, social media management case studies, videography, and software projects.',
      trim: true,
      maxlength: 320,
    },
  },
  { timestamps: true }
);

websiteSettingSchema.index({ key: 1 }, { unique: true });

websiteSettingSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: String(this._id),
    brandName: this.brandName,
    portfolioYear: this.portfolioYear,
    locationLabel: this.locationLabel,
    coordinatesLabel: this.coordinatesLabel,
    heroRoles: Array.isArray(this.heroRoles) ? this.heroRoles : [],
    heroHeadline: this.heroHeadline,
    heroSubtitle: this.heroSubtitle,
    aboutLead: this.aboutLead,
    aboutBioParagraphs: Array.isArray(this.aboutBioParagraphs) ? this.aboutBioParagraphs : [],
    availabilityText: this.availabilityText,
    contactEmail: this.contactEmail,
    contactPhone: this.contactPhone,
    instagramHandle: this.instagramHandle,
    instagramUrl: this.instagramUrl,
    capturesHandle: this.capturesHandle,
    capturesUrl: this.capturesUrl,
    githubUrl: this.githubUrl,
    linkedinUrl: this.linkedinUrl,
    seoTitle: this.seoTitle,
    seoDescription: this.seoDescription,
    updatedAt: this.updatedAt,
  };
};

export const WebsiteSetting =
  mongoose.models.WebsiteSetting || mongoose.model('WebsiteSetting', websiteSettingSchema);
