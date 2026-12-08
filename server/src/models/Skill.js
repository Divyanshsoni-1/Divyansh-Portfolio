import mongoose from 'mongoose';

export const PROFICIENCY_LEVELS = ['', 'Core', 'Proficient', 'Advanced', 'Exploring'];

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SkillCategory',
      required: true,
      index: true,
    },
    proficiency: {
      type: String,
      enum: PROFICIENCY_LEVELS,
      default: '',
    },
    isCoreTool: { type: Boolean, default: false },
    toolScope: { type: String, default: '', trim: true, maxlength: 80 },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

skillSchema.index({ categoryId: 1, published: 1, order: 1 });

skillSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: String(this._id),
    name: this.name,
    categoryId: String(this.categoryId),
    proficiency: this.proficiency || '',
    isCoreTool: Boolean(this.isCoreTool),
    toolScope: this.toolScope || '',
    published: Boolean(this.published),
    order: this.order ?? 0,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const Skill = mongoose.models.Skill || mongoose.model('Skill', skillSchema);
