import mongoose from 'mongoose';

export const TRAFFIC_SOURCES = [
  'Direct',
  'Instagram',
  'LinkedIn',
  'Google',
  'Other Referral',
];

export const DEVICE_TYPES = ['desktop', 'mobile', 'tablet', 'unknown'];

const analyticsVisitorSchema = new mongoose.Schema(
  {
    visitorId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    firstSeenAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    lastSeenAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    sessionCount: {
      type: Number,
      default: 1,
      min: 1,
    },
    pageViewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastPath: {
      type: String,
      default: '/',
      trim: true,
      maxlength: 200,
    },
    lastSource: {
      type: String,
      enum: TRAFFIC_SOURCES,
      default: 'Direct',
    },
    deviceType: {
      type: String,
      enum: DEVICE_TYPES,
      default: 'unknown',
    },
  },
  {
    collection: 'analytics_visitors',
    timestamps: false,
  }
);

analyticsVisitorSchema.index({ visitorId: 1 }, { unique: true });
analyticsVisitorSchema.index({ lastSeenAt: -1 });
analyticsVisitorSchema.index({ firstSeenAt: 1 });
analyticsVisitorSchema.index({ sessionCount: 1, lastSeenAt: -1 });

export const AnalyticsVisitor =
  mongoose.models.AnalyticsVisitor ||
  mongoose.model('AnalyticsVisitor', analyticsVisitorSchema);
