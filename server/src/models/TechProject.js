import mongoose from 'mongoose';

export const TECH_PROJECT_STATUSES = ['Live', 'Concept', 'In Progress', 'Archived'];

const highlightBlockSchema = new mongoose.Schema(
  {
    tag: { type: String, required: true, trim: true, maxlength: 60 },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    text: { type: String, required: true, trim: true, maxlength: 400 },
  },
  { _id: false }
);

const techProjectSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, trim: true, lowercase: true, maxlength: 120 },
    projectCode: { type: String, default: '', trim: true, maxlength: 40 },
    contextTag: { type: String, default: '', trim: true, maxlength: 160 },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true, maxlength: 2500 },
    technologies: { type: [String], default: [] },
    features: { type: [String], default: [] },
    highlights: { type: [highlightBlockSchema], default: [] },
    thumbnailUrl: { type: String, default: '', trim: true, maxlength: 1000 },
    githubUrl: { type: String, default: '', trim: true, maxlength: 500 },
    liveUrl: { type: String, default: '', trim: true, maxlength: 500 },
    status: {
      type: String,
      enum: TECH_PROJECT_STATUSES,
      default: 'Live',
      required: true,
    },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

techProjectSchema.index({ slug: 1 }, { unique: true });
techProjectSchema.index({ published: 1, order: 1 });

techProjectSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: String(this._id),
    slug: this.slug,
    projectCode: this.projectCode || '',
    contextTag: this.contextTag || '',
    title: this.title,
    description: this.description,
    technologies: Array.isArray(this.technologies) ? this.technologies : [],
    features: Array.isArray(this.features) ? this.features : [],
    highlights: Array.isArray(this.highlights) ? this.highlights : [],
    thumbnailUrl: this.thumbnailUrl || '',
    githubUrl: this.githubUrl || '',
    liveUrl: this.liveUrl || '',
    status: this.status,
    featured: Boolean(this.featured),
    published: Boolean(this.published),
    order: this.order ?? 0,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const TechProject =
  mongoose.models.TechProject || mongoose.model('TechProject', techProjectSchema);
