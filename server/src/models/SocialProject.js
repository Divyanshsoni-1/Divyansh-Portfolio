import mongoose from 'mongoose';

const socialLinkSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 100 },
    url: { type: String, required: true, trim: true, maxlength: 500 },
    primary: { type: Boolean, default: false },
  },
  { _id: false }
);

const socialMetricSchema = new mongoose.Schema(
  {
    value: { type: String, required: true, trim: true, maxlength: 60 },
    label: { type: String, required: true, trim: true, maxlength: 100 },
  },
  { _id: false }
);

const socialProjectSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, trim: true, lowercase: true, maxlength: 120 },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    role: { type: String, required: true, trim: true, maxlength: 140 },
    context: { type: String, default: '', trim: true, maxlength: 240 },
    description: { type: String, required: true, trim: true, maxlength: 2500 },
    services: { type: [String], default: [] },
    images: { type: [String], default: [] },
    metrics: { type: [socialMetricSchema], default: [] },
    metricsNote: { type: String, default: '', trim: true, maxlength: 500 },
    links: { type: [socialLinkSchema], default: [] },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

socialProjectSchema.index({ slug: 1 }, { unique: true });
socialProjectSchema.index({ published: 1, order: 1 });

socialProjectSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: String(this._id),
    slug: this.slug,
    title: this.title,
    role: this.role,
    context: this.context || '',
    description: this.description,
    services: Array.isArray(this.services) ? this.services : [],
    images: Array.isArray(this.images) ? this.images : [],
    metrics: Array.isArray(this.metrics) ? this.metrics : [],
    metricsNote: this.metricsNote || '',
    links: Array.isArray(this.links) ? this.links : [],
    featured: Boolean(this.featured),
    published: Boolean(this.published),
    order: this.order ?? 0,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const SocialProject =
  mongoose.models.SocialProject || mongoose.model('SocialProject', socialProjectSchema);
