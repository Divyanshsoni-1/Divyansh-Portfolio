import { z } from 'zod';
import { ARCHIVE_CATEGORIES, SOURCE_CATEGORIES } from '../models/Photo.js';
import { PROFICIENCY_LEVELS } from '../models/Skill.js';
import { TECH_PROJECT_STATUSES } from '../models/TechProject.js';
import { classifyMediaSource } from '../services/mediaStorageService.js';

function cleanLine(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim();
}

function cleanMultiline(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
}

function isSafeHttpOrLocalUrl(value, { allowEmpty = true } = {}) {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!trimmed) return allowEmpty;
  if (trimmed.startsWith('/portfolio-assets/')) return !trimmed.includes('..');
  return /^https?:\/\/[^\s<>"']+$/i.test(trimmed);
}

const optionalSafeMediaField = z
  .string()
  .transform((v) => v.trim())
  .refine((v) => isSafeHttpOrLocalUrl(v, { allowEmpty: true }), {
    message: 'Media path must be /portfolio-assets/... or an http(s):// URL.',
  })
  .optional();

const optionalSafeExternalUrl = z
  .string()
  .transform((v) => v.trim())
  .refine((v) => !v || /^https?:\/\/[^\s<>"']+$/i.test(v), {
    message: 'URL must start with http:// or https://',
  })
  .optional();

const requiredSafeSrcField = z
  .string({ required_error: 'Image source path or URL is required' })
  .transform((v) => v.trim())
  .refine((v) => classifyMediaSource(v).valid, {
    message: 'Image source must be a /portfolio-assets/... path or a valid http(s):// URL.',
  });

const optionalStringListSchema = z
  .array(z.string().transform(cleanLine).refine((s) => s.length > 0 && s.length <= 140))
  .max(40)
  .optional();

const linkItemSchema = z.object({
  label: z.string().transform(cleanLine).refine((v) => v.length >= 1 && v.length <= 100),
  url: z.string().transform((v) => v.trim()).refine((v) => /^https?:\/\/[^\s<>"']+$/i.test(v), {
    message: 'Link URL must start with http:// or https://',
  }),
  primary: z.boolean().optional(),
});

function nonEmptyUpdate(schema) {
  return schema.partial().refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update.',
  });
}

// Photo
export const photoBodySchema = z.object({
  photoId: z.string().transform(cleanLine).optional(),
  filename: z.string().transform(cleanLine).optional(),
  src: requiredSafeSrcField,
  title: z
    .string({ required_error: 'Title is required' })
    .transform(cleanLine)
    .refine((v) => v.length >= 1 && v.length <= 180, 'Title must be 1-180 characters.'),
  series: z.string().transform(cleanLine).optional(),
  subjectCaption: z.string().transform(cleanLine).optional(),
  artists: optionalStringListSchema,
  artistNames: optionalStringListSchema,
  category: z.enum(SOURCE_CATEGORIES),
  subcategory: z
    .string()
    .transform(cleanLine)
    .refine((v) => v.length >= 1 && v.length <= 80, 'Subcategory is required.'),
  archiveCategory: z.enum(ARCHIVE_CATEGORIES),
  width: z.number().int().positive().nullable().optional(),
  height: z.number().int().positive().nullable().optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
});

export const photoUpdateSchema = nonEmptyUpdate(photoBodySchema);

export const reorderSchema = z.object({
  orderedIds: z
    .array(z.string().trim().min(1))
    .min(1, 'Provide at least one item ID to reorder.')
    .max(500),
});

// Social Media
export const socialProjectSchema = z.object({
  slug: z.string().transform((v) => cleanLine(v).toLowerCase()).optional(),
  title: z
    .string()
    .transform(cleanLine)
    .refine((v) => v.length >= 1 && v.length <= 160, 'Project title is required.'),
  role: z
    .string()
    .transform(cleanLine)
    .refine((v) => v.length >= 1 && v.length <= 140, 'Role is required.'),
  context: z.string().transform(cleanLine).optional(),
  description: z
    .string()
    .transform(cleanMultiline)
    .refine((v) => v.length >= 1 && v.length <= 2500, 'Description is required.'),
  services: optionalStringListSchema,
  images: z.array(requiredSafeSrcField).max(20).optional(),
  metrics: z
    .array(
      z.object({
        value: z.string().transform(cleanLine).refine((v) => v.length >= 1 && v.length <= 60),
        label: z.string().transform(cleanLine).refine((v) => v.length >= 1 && v.length <= 100),
      })
    )
    .max(10)
    .optional(),
  metricsNote: z.string().transform(cleanMultiline).optional(),
  links: z.array(linkItemSchema).max(10).optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
});

export const socialProjectUpdateSchema = nonEmptyUpdate(socialProjectSchema);

// Videography
export const videoProjectSchema = z.object({
  slug: z.string().transform((v) => cleanLine(v).toLowerCase()).optional(),
  slotLabel: z.string().transform(cleanLine).optional(),
  category: z
    .string()
    .transform(cleanLine)
    .refine((v) => v.length >= 1 && v.length <= 140, 'Category is required.'),
  title: z
    .string()
    .transform(cleanLine)
    .refine((v) => v.length >= 1 && v.length <= 180, 'Title is required.'),
  description: z
    .string()
    .transform(cleanMultiline)
    .refine((v) => v.length >= 1 && v.length <= 2000, 'Description is required.'),
  videoSrc: optionalSafeMediaField,
  posterSrc: optionalSafeMediaField,
  aspectRatio: z.enum(['16 / 9', '9 / 16']).optional(),
  ratioLabel: z.string().transform(cleanLine).optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
});

export const videoProjectUpdateSchema = nonEmptyUpdate(videoProjectSchema);

// Tech Projects
export const techProjectSchema = z.object({
  slug: z.string().transform((v) => cleanLine(v).toLowerCase()).optional(),
  projectCode: z.string().transform(cleanLine).optional(),
  contextTag: z.string().transform(cleanLine).optional(),
  title: z
    .string()
    .transform(cleanLine)
    .refine((v) => v.length >= 1 && v.length <= 160, 'Project title is required.'),
  description: z
    .string()
    .transform(cleanMultiline)
    .refine((v) => v.length >= 1 && v.length <= 2500, 'Description is required.'),
  technologies: optionalStringListSchema,
  features: optionalStringListSchema,
  highlights: z
    .array(
      z.object({
        tag: z.string().transform(cleanLine).refine((v) => v.length >= 1 && v.length <= 60),
        title: z.string().transform(cleanLine).refine((v) => v.length >= 1 && v.length <= 100),
        text: z.string().transform(cleanMultiline).refine((v) => v.length >= 1 && v.length <= 400),
      })
    )
    .max(12)
    .optional(),
  thumbnailUrl: optionalSafeMediaField,
  githubUrl: optionalSafeExternalUrl,
  liveUrl: optionalSafeExternalUrl,
  status: z.enum(TECH_PROJECT_STATUSES).optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
});

export const techProjectUpdateSchema = nonEmptyUpdate(techProjectSchema);

// Experience
export const experienceSchema = z.object({
  slug: z.string().transform((v) => cleanLine(v).toLowerCase()).optional(),
  organization: z
    .string()
    .transform(cleanLine)
    .refine((v) => v.length >= 1 && v.length <= 160, 'Organization is required.'),
  role: z
    .string()
    .transform(cleanLine)
    .refine((v) => v.length >= 1 && v.length <= 160, 'Role is required.'),
  eyebrow: z.string().transform(cleanLine).optional(),
  description: z
    .string()
    .transform(cleanMultiline)
    .refine((v) => v.length >= 1 && v.length <= 2500, 'Description is required.'),
  highlights: optionalStringListSchema,
  startDate: z.string().transform(cleanLine).optional(),
  endDate: z.string().transform(cleanLine).optional(),
  currentlyWorking: z.boolean().optional(),
  links: z.array(linkItemSchema).max(10).optional(),
  reportedMetrics: z
    .array(
      z.object({
        figure: z.string().transform(cleanLine).refine((v) => v.length >= 1 && v.length <= 60),
        detail: z.string().transform(cleanLine).refine((v) => v.length >= 1 && v.length <= 100),
      })
    )
    .max(10)
    .optional(),
  reportedNote: z.string().transform(cleanMultiline).optional(),
  hasArchivePreview: z.boolean().optional(),
  published: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
});

export const experienceUpdateSchema = nonEmptyUpdate(experienceSchema);

// Skills
export const skillCategorySchema = z.object({
  slug: z.string().transform((v) => cleanLine(v).toLowerCase()).optional(),
  title: z
    .string()
    .transform(cleanLine)
    .refine((v) => v.length >= 1 && v.length <= 140, 'Category title is required.'),
  kicker: z.string().transform(cleanLine).optional(),
  description: z.string().transform(cleanMultiline).optional(),
  route: z.string().transform(cleanLine).optional(),
  routeLabel: z.string().transform(cleanLine).optional(),
  published: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
});

export const skillCategoryUpdateSchema = nonEmptyUpdate(skillCategorySchema);

export const skillSchema = z.object({
  name: z
    .string()
    .transform(cleanLine)
    .refine((v) => v.length >= 1 && v.length <= 120, 'Skill name is required.'),
  categoryId: z.string().trim().min(1, 'Skill category is required.'),
  proficiency: z.enum(PROFICIENCY_LEVELS).optional(),
  isCoreTool: z.boolean().optional(),
  toolScope: z.string().transform(cleanLine).optional(),
  published: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
});

export const skillUpdateSchema = nonEmptyUpdate(skillSchema);

// Website Settings (full replacement PUT)
export const websiteSettingsSchema = z.object({
  brandName: z.string().transform(cleanLine).refine((v) => v.length >= 1 && v.length <= 100),
  portfolioYear: z.string().transform(cleanLine).refine((v) => v.length >= 1 && v.length <= 60),
  locationLabel: z.string().transform(cleanLine).refine((v) => v.length >= 1 && v.length <= 100),
  coordinatesLabel: z.string().transform(cleanLine).optional().default(''),
  heroRoles: optionalStringListSchema.default([]),
  heroHeadline: z.string().transform(cleanLine).refine((v) => v.length >= 1 && v.length <= 180),
  heroSubtitle: z.string().transform(cleanMultiline).refine((v) => v.length >= 1 && v.length <= 400),
  aboutLead: z.string().transform(cleanMultiline).refine((v) => v.length >= 1 && v.length <= 800),
  aboutBioParagraphs: z
    .array(z.string().transform(cleanMultiline).refine((v) => v.length >= 1 && v.length <= 1500))
    .max(8)
    .optional()
    .default([]),
  availabilityText: z.string().transform(cleanMultiline).refine((v) => v.length >= 1 && v.length <= 500),
  contactEmail: z
    .string()
    .trim()
    .email('Invalid contact email address')
    .max(254)
    .transform((v) => v.toLowerCase()),
  contactPhone: z.string().transform(cleanLine).optional().default(''),
  instagramHandle: z.string().transform(cleanLine).optional().default(''),
  instagramUrl: optionalSafeExternalUrl.default(''),
  capturesHandle: z.string().transform(cleanLine).optional().default(''),
  capturesUrl: optionalSafeExternalUrl.default(''),
  githubUrl: optionalSafeExternalUrl.default(''),
  linkedinUrl: optionalSafeExternalUrl.default(''),
  seoTitle: z.string().transform(cleanLine).refine((v) => v.length >= 1 && v.length <= 160),
  seoDescription: z.string().transform(cleanMultiline).refine((v) => v.length >= 1 && v.length <= 320),
});
