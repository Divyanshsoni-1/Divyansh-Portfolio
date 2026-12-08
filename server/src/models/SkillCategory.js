import mongoose from 'mongoose';

const skillCategorySchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, trim: true, lowercase: true, maxlength: 100 },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    kicker: { type: String, default: '', trim: true, maxlength: 80 },
    description: { type: String, default: '', trim: true, maxlength: 600 },
    route: { type: String, default: '', trim: true, maxlength: 120 },
    routeLabel: { type: String, default: '', trim: true, maxlength: 100 },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

skillCategorySchema.index({ slug: 1 }, { unique: true });
skillCategorySchema.index({ published: 1, order: 1 });

skillCategorySchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: String(this._id),
    slug: this.slug,
    title: this.title,
    kicker: this.kicker || '',
    description: this.description || '',
    route: this.route || '',
    routeLabel: this.routeLabel || '',
    published: Boolean(this.published),
    order: this.order ?? 0,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const SkillCategory =
  mongoose.models.SkillCategory || mongoose.model('SkillCategory', skillCategorySchema);
