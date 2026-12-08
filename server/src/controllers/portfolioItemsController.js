import mongoose from 'mongoose';
import { Experience } from '../models/Experience.js';
import { Skill } from '../models/Skill.js';
import { SkillCategory } from '../models/SkillCategory.js';
import { SocialProject } from '../models/SocialProject.js';
import { TechProject } from '../models/TechProject.js';
import { VideoProject } from '../models/VideoProject.js';
import { WebsiteSetting } from '../models/WebsiteSetting.js';
import { classifyMediaSource, getMediaStorageCapabilities } from '../services/mediaStorageService.js';
import {
  createSlug,
  ensureDbConnected,
  escapeRegExp,
  handleDuplicateKeyError,
  parsePagination,
  validateObjectId,
} from './cmsHelpers.js';

function createCrudHandlers({ Model, itemKey, listKey, slugSourceField = 'title', duplicateMessage }) {
  return {
    async listPublic(req, res, next) {
      try {
        if (!ensureDbConnected(res)) return;
        const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 50, maxLimit: 100 });
        const [docs, total] = await Promise.all([
          Model.find().where('published').equals(true).sort({ order: 1, createdAt: 1 }).skip(skip).limit(limit).exec(),
          Model.countDocuments().where('published').equals(true),
        ]);

        return res.status(200).json({
          success: true,
          [listKey]: docs.map((d) => d.toSafeJSON()),
          pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
        });
      } catch (err) {
        return next(err);
      }
    },

    async listAdmin(req, res, next) {
      try {
        if (!ensureDbConnected(res)) return;
        const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 50, maxLimit: 100 });
        const rawSearch =
          typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';

        const query = Model.find();
        const countQuery = Model.countDocuments();

        if (rawSearch) {
          const pattern = new RegExp(escapeRegExp(rawSearch), 'i');
          const clauses = [{ [slugSourceField]: pattern }, { description: pattern }];
          if (slugSourceField !== 'title' && Model.schema.path('role')) clauses.push({ role: pattern });
          if (Model.schema.path('category')) clauses.push({ category: pattern });
          query.or(clauses);
          countQuery.or(clauses);
        }

        const [docs, total] = await Promise.all([
          query.sort({ order: 1, createdAt: 1 }).skip(skip).limit(limit).exec(),
          countQuery.exec(),
        ]);

        return res.status(200).json({
          success: true,
          [listKey]: docs.map((d) => d.toSafeJSON()),
          pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
        });
      } catch (err) {
        return next(err);
      }
    },

    async createAdmin(req, res, next) {
      try {
        if (!ensureDbConnected(res)) return;
        const payload = { ...req.validatedBody };

        if (!payload.slug) {
          payload.slug = `${createSlug(payload[slugSourceField], itemKey)}-${Date.now().toString(36).slice(-4)}`;
        }
        if (payload.order === undefined) {
          const last = await Model.findOne().sort({ order: -1 }).select('order').lean();
          payload.order = (last?.order ?? 0) + 1;
        }

        const created = await Model.create(payload);
        return res.status(201).json({
          success: true,
          [itemKey]: created.toSafeJSON(),
        });
      } catch (err) {
        return handleDuplicateKeyError(err, res, next, duplicateMessage);
      }
    },

    async updateAdmin(req, res, next) {
      try {
        if (!ensureDbConnected(res)) return;
        const { id } = req.params;
        if (!validateObjectId(id, res, itemKey)) return;

        const updates = { ...req.validatedBody };
        const updated = await Model.findByIdAndUpdate(id, updates, {
          new: true,
          runValidators: true,
        });

        if (!updated) {
          return res.status(404).json({
            success: false,
            error: { code: 'NOT_FOUND', message: `${itemKey} not found` },
          });
        }

        return res.status(200).json({
          success: true,
          [itemKey]: updated.toSafeJSON(),
        });
      } catch (err) {
        return handleDuplicateKeyError(err, res, next, duplicateMessage);
      }
    },

    async deleteAdmin(req, res, next) {
      try {
        if (!ensureDbConnected(res)) return;
        const { id } = req.params;
        if (!validateObjectId(id, res, itemKey)) return;

        const deleted = await Model.findByIdAndDelete(id);
        if (!deleted) {
          return res.status(404).json({
            success: false,
            error: { code: 'NOT_FOUND', message: `${itemKey} not found` },
          });
        }

        return res.status(200).json({
          success: true,
          deletedId: String(deleted._id),
        });
      } catch (err) {
        return next(err);
      }
    },

    async reorderAdmin(req, res, next) {
      try {
        if (!ensureDbConnected(res)) return;
        const { orderedIds } = req.validatedBody;
        for (const id of orderedIds) {
          if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
              success: false,
              error: { code: 'INVALID_ID', message: 'Invalid ID in reorder list' },
            });
          }
        }

        await Model.bulkWrite(
          orderedIds.map((id, idx) => ({
            updateOne: {
              filter: { _id: new mongoose.Types.ObjectId(id) },
              update: { $set: { order: idx + 1 } },
            },
          }))
        );

        return res.status(200).json({
          success: true,
          reorderedCount: orderedIds.length,
        });
      } catch (err) {
        return next(err);
      }
    },
  };
}

export const socialProjectController = createCrudHandlers({
  Model: SocialProject,
  itemKey: 'project',
  listKey: 'projects',
  slugSourceField: 'title',
  duplicateMessage: 'A social media project with this slug already exists',
});

export const techProjectController = createCrudHandlers({
  Model: TechProject,
  itemKey: 'project',
  listKey: 'projects',
  slugSourceField: 'title',
  duplicateMessage: 'A tech project with this slug already exists',
});

export const experienceController = createCrudHandlers({
  Model: Experience,
  itemKey: 'experience',
  listKey: 'experiences',
  slugSourceField: 'organization',
  duplicateMessage: 'An experience entry with this slug already exists',
});

const baseVideoCrud = createCrudHandlers({
  Model: VideoProject,
  itemKey: 'video',
  listKey: 'videos',
  slugSourceField: 'title',
  duplicateMessage: 'A video project with this slug already exists',
});

function enrichVideoPayload(payload) {
  const enriched = { ...payload };
  if (enriched.videoSrc) {
    const info = classifyMediaSource(enriched.videoSrc);
    enriched.storageProvider = info.valid ? info.provider : 'external-url';
    enriched.videoSrc = info.valid ? info.normalizedSrc : enriched.videoSrc;
  } else {
    enriched.storageProvider = 'placeholder';
  }
  if (!enriched.ratioLabel) {
    enriched.ratioLabel =
      enriched.aspectRatio === '9 / 16' ? '9:16 VERTICAL' : '16:9 WIDESCREEN';
  }
  return enriched;
}

export const videoProjectController = {
  listPublic: baseVideoCrud.listPublic,
  async listAdmin(req, res, next) {
    try {
      if (!ensureDbConnected(res)) return;
      const docs = await VideoProject.find().sort({ order: 1, createdAt: 1 }).exec();
      return res.status(200).json({
        success: true,
        videos: docs.map((d) => d.toSafeJSON()),
        mediaCapabilities: getMediaStorageCapabilities(),
      });
    } catch (err) {
      return next(err);
    }
  },
  createAdmin(req, res, next) {
    req.validatedBody = enrichVideoPayload(req.validatedBody);
    return baseVideoCrud.createAdmin(req, res, next);
  },
  updateAdmin(req, res, next) {
    req.validatedBody = enrichVideoPayload(req.validatedBody);
    return baseVideoCrud.updateAdmin(req, res, next);
  },
  deleteAdmin: baseVideoCrud.deleteAdmin,
  reorderAdmin: baseVideoCrud.reorderAdmin,
};

// Skills & Skill Categories
export async function listPublicSkills(_req, res, next) {
  try {
    if (!ensureDbConnected(res)) return;

    const [categories, skills] = await Promise.all([
      SkillCategory.find().where('published').equals(true).sort({ order: 1, createdAt: 1 }).exec(),
      Skill.find().where('published').equals(true).sort({ order: 1, createdAt: 1 }).exec(),
    ]);

    const skillsByCategory = new Map();
    const coreTools = [];

    for (const s of skills) {
      const safe = s.toSafeJSON();
      const list = skillsByCategory.get(safe.categoryId) || [];
      list.push(safe);
      skillsByCategory.set(safe.categoryId, list);
      if (safe.isCoreTool) {
        coreTools.push(safe);
      }
    }

    return res.status(200).json({
      success: true,
      categories: categories.map((cat) => {
        const safeCat = cat.toSafeJSON();
        return {
          ...safeCat,
          skills: skillsByCategory.get(safeCat.id) || [],
        };
      }),
      coreTools,
    });
  } catch (err) {
    return next(err);
  }
}

export async function listAdminSkills(_req, res, next) {
  try {
    if (!ensureDbConnected(res)) return;
    const [categories, skills] = await Promise.all([
      SkillCategory.find().sort({ order: 1, createdAt: 1 }).exec(),
      Skill.find().sort({ order: 1, createdAt: 1 }).exec(),
    ]);

    return res.status(200).json({
      success: true,
      categories: categories.map((c) => c.toSafeJSON()),
      skills: skills.map((s) => s.toSafeJSON()),
    });
  } catch (err) {
    return next(err);
  }
}

export async function createSkillCategory(req, res, next) {
  try {
    if (!ensureDbConnected(res)) return;
    const payload = { ...req.validatedBody };
    if (!payload.slug) {
      payload.slug = `${createSlug(payload.title, 'cat')}-${Date.now().toString(36).slice(-4)}`;
    }
    if (payload.order === undefined) {
      const last = await SkillCategory.findOne().sort({ order: -1 }).select('order').lean();
      payload.order = (last?.order ?? 0) + 1;
    }
    const created = await SkillCategory.create(payload);
    return res.status(201).json({ success: true, category: created.toSafeJSON() });
  } catch (err) {
    return handleDuplicateKeyError(err, res, next, 'Skill category slug already exists');
  }
}

export async function updateSkillCategory(req, res, next) {
  try {
    if (!ensureDbConnected(res)) return;
    const { id } = req.params;
    if (!validateObjectId(id, res, 'skill category')) return;
    const updated = await SkillCategory.findByIdAndUpdate(id, req.validatedBody, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Skill category not found' },
      });
    }
    return res.status(200).json({ success: true, category: updated.toSafeJSON() });
  } catch (err) {
    return handleDuplicateKeyError(err, res, next, 'Skill category slug already exists');
  }
}

export async function deleteSkillCategory(req, res, next) {
  try {
    if (!ensureDbConnected(res)) return;
    const { id } = req.params;
    if (!validateObjectId(id, res, 'skill category')) return;
    const deleted = await SkillCategory.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Skill category not found' },
      });
    }
    await Skill.deleteMany({ categoryId: deleted._id });
    return res.status(200).json({ success: true, deletedId: String(deleted._id) });
  } catch (err) {
    return next(err);
  }
}

export async function createSkillItem(req, res, next) {
  try {
    if (!ensureDbConnected(res)) return;
    const payload = { ...req.validatedBody };
    if (!validateObjectId(payload.categoryId, res, 'skill category')) return;

    const categoryExists = await SkillCategory.exists({ _id: payload.categoryId });
    if (!categoryExists) {
      return res.status(404).json({
        success: false,
        error: { code: 'CATEGORY_NOT_FOUND', message: 'Skill category does not exist' },
      });
    }

    if (payload.order === undefined) {
      const last = await Skill.findOne().sort({ order: -1 }).select('order').lean();
      payload.order = (last?.order ?? 0) + 1;
    }

    const created = await Skill.create(payload);
    return res.status(201).json({ success: true, skill: created.toSafeJSON() });
  } catch (err) {
    return next(err);
  }
}

export async function updateSkillItem(req, res, next) {
  try {
    if (!ensureDbConnected(res)) return;
    const { id } = req.params;
    if (!validateObjectId(id, res, 'skill')) return;
    if (req.validatedBody.categoryId && !validateObjectId(req.validatedBody.categoryId, res, 'skill category')) {
      return;
    }

    const updated = await Skill.findByIdAndUpdate(id, req.validatedBody, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Skill not found' },
      });
    }
    return res.status(200).json({ success: true, skill: updated.toSafeJSON() });
  } catch (err) {
    return next(err);
  }
}

export async function deleteSkillItem(req, res, next) {
  try {
    if (!ensureDbConnected(res)) return;
    const { id } = req.params;
    if (!validateObjectId(id, res, 'skill')) return;

    const deleted = await Skill.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Skill not found' },
      });
    }
    return res.status(200).json({ success: true, deletedId: String(deleted._id) });
  } catch (err) {
    return next(err);
  }
}

// Website Settings (singleton)
export async function getPublicSettings(_req, res, next) {
  try {
    if (!ensureDbConnected(res)) return;
    const doc = await WebsiteSetting.findOne({ key: 'main' });
    return res.status(200).json({
      success: true,
      settings: doc ? doc.toSafeJSON() : null,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminSettings(_req, res, next) {
  try {
    if (!ensureDbConnected(res)) return;
    let doc = await WebsiteSetting.findOne({ key: 'main' });
    if (!doc) {
      doc = await WebsiteSetting.create({ key: 'main' });
    }
    return res.status(200).json({
      success: true,
      settings: doc.toSafeJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateAdminSettings(req, res, next) {
  try {
    if (!ensureDbConnected(res)) return;
    const updated = await WebsiteSetting.findOneAndUpdate(
      { key: 'main' },
      { ...req.validatedBody, key: 'main' },
      { new: true, upsert: true, runValidators: true }
    );
    return res.status(200).json({
      success: true,
      settings: updated.toSafeJSON(),
    });
  } catch (err) {
    return next(err);
  }
}
