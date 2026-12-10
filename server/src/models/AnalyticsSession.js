import mongoose from 'mongoose';
import { DEVICE_TYPES, TRAFFIC_SOURCES } from './AnalyticsVisitor.js';

const analyticsSessionSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    visitorId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    isReturning: {
      type: Boolean,
      default: false,
    },
    trafficSource: {
      type: String,
      enum: TRAFFIC_SOURCES,
      default: 'Direct',
    },
    referrerDomain: {
      type: String,
      default: '',
      trim: true,
      maxlength: 200,
    },
    utmSource: {
      type: String,
      default: '',
      trim: true,
      maxlength: 100,
    },
    utmMedium: {
      type: String,
      default: '',
      trim: true,
      maxlength: 100,
    },
    utmCampaign: {
      type: String,
      default: '',
      trim: true,
      maxlength: 100,
    },
    entryPath: {
      type: String,
      default: '/',
      trim: true,
      maxlength: 200,
    },
    lastPath: {
      type: String,
      default: '/',
      trim: true,
      maxlength: 200,
    },
    pageViewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    deviceType: {
      type: String,
      enum: DEVICE_TYPES,
      default: 'unknown',
    },
    startedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    lastActivityAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    collection: 'analytics_sessions',
    timestamps: false,
  }
);

analyticsSessionSchema.index({ sessionId: 1 }, { unique: true });
analyticsSessionSchema.index({ visitorId: 1, startedAt: -1 });
analyticsSessionSchema.index({ lastActivityAt: -1 });
analyticsSessionSchema.index({ startedAt: -1, trafficSource: 1 });

export const AnalyticsSession =
  mongoose.models.AnalyticsSession ||
  mongoose.model('AnalyticsSession', analyticsSessionSchema);
