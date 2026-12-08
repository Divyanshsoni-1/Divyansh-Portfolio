import mongoose from 'mongoose';

const videoProjectSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, trim: true, lowercase: true, maxlength: 120 },
    slotLabel: { type: String, default: '', trim: true, maxlength: 120 },
    category: { type: String, required: true, trim: true, maxlength: 140 },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    videoSrc: { type: String, default: '', trim: true, maxlength: 1000 },
    posterSrc: { type: String, default: '', trim: true, maxlength: 1000 },
    aspectRatio: {
      type: String,
      enum: ['16 / 9', '9 / 16'],
      default: '16 / 9',
    },
    ratioLabel: { type: String, default: '16:9 WIDESCREEN', trim: true, maxlength: 60 },
    storageProvider: {
      type: String,
      enum: ['local', 'external-url', 'placeholder'],
      default: 'local',
    },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

videoProjectSchema.index({ slug: 1 }, { unique: true });
videoProjectSchema.index({ published: 1, order: 1 });

videoProjectSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: String(this._id),
    slug: this.slug,
    slotLabel: this.slotLabel || '',
    category: this.category,
    title: this.title,
    description: this.description,
    videoSrc: this.videoSrc || '',
    posterSrc: this.posterSrc || '',
    aspectRatio: this.aspectRatio,
    ratioLabel: this.ratioLabel || (this.aspectRatio === '9 / 16' ? '9:16 VERTICAL' : '16:9 WIDESCREEN'),
    storageProvider: this.storageProvider,
    featured: Boolean(this.featured),
    published: Boolean(this.published),
    order: this.order ?? 0,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const VideoProject =
  mongoose.models.VideoProject || mongoose.model('VideoProject', videoProjectSchema);
