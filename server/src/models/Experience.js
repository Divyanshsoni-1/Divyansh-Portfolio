import mongoose from 'mongoose';

const expLinkSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 100 },
    url: { type: String, required: true, trim: true, maxlength: 500 },
    primary: { type: Boolean, default: false },
  },
  { _id: false }
);

const expMetricSchema = new mongoose.Schema(
  {
    figure: { type: String, required: true, trim: true, maxlength: 60 },
    detail: { type: String, required: true, trim: true, maxlength: 100 },
  },
  { _id: false }
);

const experienceSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, trim: true, lowercase: true, maxlength: 120 },
    organization: { type: String, required: true, trim: true, maxlength: 160 },
    role: { type: String, required: true, trim: true, maxlength: 160 },
    eyebrow: { type: String, default: '', trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true, maxlength: 2500 },
    highlights: { type: [String], default: [] },
    startDate: { type: String, default: '', trim: true, maxlength: 40 },
    endDate: { type: String, default: '', trim: true, maxlength: 40 },
    currentlyWorking: { type: Boolean, default: false },
    links: { type: [expLinkSchema], default: [] },
    reportedMetrics: { type: [expMetricSchema], default: [] },
    reportedNote: { type: String, default: '', trim: true, maxlength: 500 },
    hasArchivePreview: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

experienceSchema.index({ slug: 1 }, { unique: true });
experienceSchema.index({ published: 1, order: 1 });

experienceSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: String(this._id),
    slug: this.slug,
    organization: this.organization,
    role: this.role,
    eyebrow: this.eyebrow || '',
    description: this.description,
    highlights: Array.isArray(this.highlights) ? this.highlights : [],
    startDate: this.startDate || '',
    endDate: this.currentlyWorking ? '' : this.endDate || '',
    currentlyWorking: Boolean(this.currentlyWorking),
    links: Array.isArray(this.links) ? this.links : [],
    reportedMetrics: Array.isArray(this.reportedMetrics) ? this.reportedMetrics : [],
    reportedNote: this.reportedNote || '',
    hasArchivePreview: Boolean(this.hasArchivePreview),
    published: Boolean(this.published),
    order: this.order ?? 0,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const Experience =
  mongoose.models.Experience || mongoose.model('Experience', experienceSchema);
