import mongoose from 'mongoose';

const seedMetaSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, trim: true },
    completedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

seedMetaSchema.index({ key: 1 }, { unique: true });

export const SeedMeta = mongoose.models.SeedMeta || mongoose.model('SeedMeta', seedMetaSchema);
