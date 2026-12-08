import mongoose from 'mongoose';

export const ARCHIVE_CATEGORIES = [
  'celebrities-events',
  'concerts-live-music',
  'travel',
  'nature-wildlife',
  'commercial',
  'portraits',
];

export const SOURCE_CATEGORIES = ['commercial', 'events', 'people', 'nature-travel'];

const photoSchema = new mongoose.Schema(
  {
    photoId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    filename: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },
    src: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    storageProvider: {
      type: String,
      enum: ['local', 'external-url', 'cloud-pending'],
      default: 'local',
    },
    storageKey: {
      type: String,
      default: '',
      trim: true,
      maxlength: 500,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180,
    },
    series: {
      type: String,
      default: '',
      trim: true,
      maxlength: 180,
    },
    subjectCaption: {
      type: String,
      default: '',
      trim: true,
      maxlength: 180,
    },
    artists: {
      type: [String],
      default: [],
    },
    artistNames: {
      type: [String],
      default: [],
    },
    category: {
      type: String,
      enum: SOURCE_CATEGORIES,
      required: true,
    },
    subcategory: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    archiveCategory: {
      type: String,
      enum: ARCHIVE_CATEGORIES,
      required: true,
    },
    width: {
      type: Number,
      default: null,
    },
    height: {
      type: Number,
      default: null,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    published: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      transform(_doc, ret) {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

photoSchema.index({ photoId: 1 }, { unique: true });
photoSchema.index({ published: 1, order: 1 });
photoSchema.index({ archiveCategory: 1, published: 1, order: 1 });

photoSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: String(this._id),
    photoId: this.photoId,
    filename: this.filename,
    src: this.src,
    storageProvider: this.storageProvider,
    title: this.title,
    series: this.series || '',
    subjectCaption: this.subjectCaption || '',
    artists: Array.isArray(this.artists) ? this.artists : [],
    artistNames: Array.isArray(this.artistNames) ? this.artistNames : [],
    category: this.category,
    subcategory: this.subcategory,
    archiveCategory: this.archiveCategory,
    width: this.width ?? null,
    height: this.height ?? null,
    featured: Boolean(this.featured),
    published: Boolean(this.published),
    order: this.order ?? 0,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const Photo = mongoose.models.Photo || mongoose.model('Photo', photoSchema);
