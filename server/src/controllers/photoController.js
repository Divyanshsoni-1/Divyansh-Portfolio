import path from 'node:path';
import mongoose from 'mongoose';
import { ARCHIVE_CATEGORIES, Photo } from '../models/Photo.js';
import { classifyMediaSource, getMediaStorageCapabilities } from '../services/mediaStorageService.js';
import {
  createSlug,
  ensureDbConnected,
  escapeRegExp,
  handleDuplicateKeyError,
  parsePagination,
  validateObjectId,
} from './cmsHelpers.js';

function deriveFilename(src, explicitFilename) {
  if (explicitFilename) return explicitFilename;
  try {
    const cleanPath = src.split('?')[0];
    return path.posix.basename(cleanPath) || `photo-${Date.now()}.jpg`;
  } catch {
    return `photo-${Date.now()}.jpg`;
  }
}

function matchesPhotoArchiveCategory(photo, archiveCatId) {
  if (!archiveCatId || archiveCatId === 'all') return true;
  if (photo.archiveCategory === archiveCatId) return true;
  if (archiveCatId === 'portraits' && photo.category === 'people') return true;
  return false;
}

function buildPhotoCounts(docs) {
  const byCategory = {};
  const bySubcategory = {};
  const byMainCategory = Object.fromEntries(ARCHIVE_CATEGORIES.map((c) => [c, 0]));

  for (const photo of docs) {
    byCategory[photo.category] = (byCategory[photo.category] || 0) + 1;
    const subKey = `${photo.category}:${photo.subcategory}`;
    bySubcategory[subKey] = (bySubcategory[subKey] || 0) + 1;
    for (const archiveCat of ARCHIVE_CATEGORIES) {
      if (matchesPhotoArchiveCategory(photo, archiveCat)) {
        byMainCategory[archiveCat] += 1;
      }
    }
  }

  return {
    total: docs.length,
    byCategory,
    bySubcategory,
    byMainCategory,
  };
}

export async function listPublicPhotos(req, res, next) {
  try {
    if (!ensureDbConnected(res)) return;

    const rawCategory =
      typeof req.query.archiveCategory === 'string' ? req.query.archiveCategory.trim() : '';
    const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 100, maxLimit: 200 });

    const allPublished = await Photo.find().where('published').equals(true).sort({ order: 1, createdAt: 1 }).exec();
    const counts = buildPhotoCounts(allPublished);

    let filtered = allPublished;
    if (rawCategory && rawCategory !== 'all') {
      if (!ARCHIVE_CATEGORIES.includes(rawCategory)) {
        return res.status(400).json({
          success: false,
          error: { code: 'INVALID_CATEGORY', message: 'Invalid archive category filter' },
        });
      }
      filtered = allPublished.filter((p) => matchesPhotoArchiveCategory(p, rawCategory));
    }

    const totalFiltered = filtered.length;
    const docs = filtered.slice(skip, skip + limit);

    return res.status(200).json({
      success: true,
      photos: docs.map((d) => d.toSafeJSON()),
      counts,
      pagination: {
        page,
        limit,
        total: totalFiltered,
        totalPages: Math.max(1, Math.ceil(totalFiltered / limit)),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function listAdminPhotos(req, res, next) {
  try {
    if (!ensureDbConnected(res)) return;

    const rawCategory =
      typeof req.query.archiveCategory === 'string' ? req.query.archiveCategory.trim() : '';
    const rawVisibility =
      typeof req.query.visibility === 'string' ? req.query.visibility.trim().toLowerCase() : 'all';
    const rawSearch =
      typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';
    const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 24, maxLimit: 100 });

    if (rawCategory && rawCategory !== 'all' && !ARCHIVE_CATEGORIES.includes(rawCategory)) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_CATEGORY', message: 'Invalid archive category filter' },
      });
    }

    const allPhotos = await Photo.find().sort({ order: 1, createdAt: 1 }).exec();

    const summary = {
      total: allPhotos.length,
      published: allPhotos.filter((p) => p.published).length,
      draft: allPhotos.filter((p) => !p.published).length,
      featured: allPhotos.filter((p) => p.featured).length,
      byArchiveCategory: Object.fromEntries(ARCHIVE_CATEGORIES.map((c) => [c, 0])),
    };
    for (const p of allPhotos) {
      for (const archiveCat of ARCHIVE_CATEGORIES) {
        if (matchesPhotoArchiveCategory(p, archiveCat)) {
          summary.byArchiveCategory[archiveCat] += 1;
        }
      }
    }

    const searchPattern = rawSearch ? new RegExp(escapeRegExp(rawSearch), 'i') : null;
    const filteredDocs = allPhotos.filter((p) => {
      if (rawCategory && rawCategory !== 'all' && !matchesPhotoArchiveCategory(p, rawCategory)) {
        return false;
      }
      if (rawVisibility === 'published' && !p.published) return false;
      if (rawVisibility === 'draft' && p.published) return false;
      if (searchPattern) {
        const haystack = [p.title, p.series, p.subjectCaption, p.filename]
          .filter(Boolean)
          .join(' ');
        if (!searchPattern.test(haystack)) return false;
      }
      return true;
    });

    const total = filteredDocs.length;
    const docs = filteredDocs.slice(skip, skip + limit);

    return res.status(200).json({
      success: true,
      photos: docs.map((d) => d.toSafeJSON()),
      summary,
      mediaCapabilities: getMediaStorageCapabilities(),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function createAdminPhoto(req, res, next) {
  try {
    if (!ensureDbConnected(res)) return;

    const payload = req.validatedBody;
    const mediaInfo = classifyMediaSource(payload.src);
    if (!mediaInfo.valid) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_MEDIA_SOURCE', message: mediaInfo.reason },
      });
    }

    const filename = deriveFilename(mediaInfo.normalizedSrc, payload.filename);
    const photoId =
      payload.photoId || `${createSlug(payload.subcategory, 'photo')}-${Date.now().toString(36)}`;

    let nextOrder = payload.order;
    if (nextOrder === undefined) {
      const highest = await Photo.findOne().sort({ order: -1 }).select('order').lean();
      nextOrder = (highest?.order ?? 0) + 1;
    }

    const created = await Photo.create({
      ...payload,
      photoId,
      filename,
      src: mediaInfo.normalizedSrc,
      storageProvider: mediaInfo.provider,
      order: nextOrder,
    });

    return res.status(201).json({
      success: true,
      photo: created.toSafeJSON(),
    });
  } catch (err) {
    return handleDuplicateKeyError(err, res, next, 'A photograph with this photoId already exists');
  }
}

export async function updateAdminPhoto(req, res, next) {
  try {
    if (!ensureDbConnected(res)) return;
    const { id } = req.params;
    if (!validateObjectId(id, res, 'photograph')) return;

    const updates = { ...req.validatedBody };
    if (typeof updates.src === 'string') {
      const mediaInfo = classifyMediaSource(updates.src);
      if (!mediaInfo.valid) {
        return res.status(400).json({
          success: false,
          error: { code: 'INVALID_MEDIA_SOURCE', message: mediaInfo.reason },
        });
      }
      updates.src = mediaInfo.normalizedSrc;
      updates.storageProvider = mediaInfo.provider;
    }

    const updated = await Photo.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        error: { code: 'PHOTO_NOT_FOUND', message: 'Photograph not found' },
      });
    }

    return res.status(200).json({
      success: true,
      photo: updated.toSafeJSON(),
    });
  } catch (err) {
    return handleDuplicateKeyError(err, res, next, 'A photograph with this photoId already exists');
  }
}

export async function deleteAdminPhoto(req, res, next) {
  try {
    if (!ensureDbConnected(res)) return;
    const { id } = req.params;
    if (!validateObjectId(id, res, 'photograph')) return;

    const deleted = await Photo.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: { code: 'PHOTO_NOT_FOUND', message: 'Photograph not found' },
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

export async function reorderAdminPhotos(req, res, next) {
  try {
    if (!ensureDbConnected(res)) return;
    const { orderedIds } = req.validatedBody;

    for (const id of orderedIds) {
      if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
          success: false,
          error: { code: 'INVALID_ID', message: 'Invalid photograph identifier in reorder list' },
        });
      }
    }

    const ops = orderedIds.map((id, idx) => ({
      updateOne: {
        filter: { _id: new mongoose.Types.ObjectId(id) },
        update: { $set: { order: idx + 1 } },
      },
    }));

    await Photo.bulkWrite(ops);

    return res.status(200).json({
      success: true,
      reorderedCount: orderedIds.length,
    });
  } catch (err) {
    return next(err);
  }
}
