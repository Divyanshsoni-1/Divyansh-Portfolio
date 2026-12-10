import mongoose from 'mongoose';
import { DEVICE_TYPES, TRAFFIC_SOURCES } from './AnalyticsVisitor.js';

export const ANALYTICS_EVENT_TYPES = ['pageview', 'category_view'];

const analyticsEventSchema = new mongoose.Schema(
  {
    eventId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    dedupeKey: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    visitorId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    sessionId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    eventType: {
      type: String,
      enum: ANALYTICS_EVENT_TYPES,
      default: 'pageview',
    },
    path: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    pageLabel: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    category: {
      type: String,
      default: '',
      trim: true,
      maxlength: 100,
    },
    categoryLabel: {
      type: String,
      default: '',
      trim: true,
      maxlength: 120,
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
    deviceType: {
      type: String,
      enum: DEVICE_TYPES,
      default: 'unknown',
    },
    isReturning: {
      type: Boolean,
      default: false,
    },
    occurredAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    collection: 'analytics_events',
    timestamps: false,
  }
);

analyticsEventSchema.index({ eventId: 1 }, { unique: true });
analyticsEventSchema.index({ dedupeKey: 1, occurredAt: -1 });
analyticsEventSchema.index({ eventType: 1, occurredAt: -1 });
analyticsEventSchema.index({ path: 1, eventType: 1, occurredAt: -1 });
analyticsEventSchema.index({ category: 1, eventType: 1, occurredAt: -1 });
analyticsEventSchema.index({ trafficSource: 1, occurredAt: -1 });
analyticsEventSchema.index({ visitorId: 1, occurredAt: -1 });

analyticsEventSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: String(this._id),
    eventType: this.eventType,
    path: this.path,
    pageLabel: this.pageLabel,
    category: this.category || '',
    categoryLabel: this.categoryLabel || '',
    trafficSource: this.trafficSource,
    referrerDomain: this.referrerDomain || '',
    deviceType: this.deviceType,
    isReturning: Boolean(this.isReturning),
    sessionShortId: this.sessionId ? this.sessionId.slice(0, 8) : '',
    occurredAt: this.occurredAt,
  };
};

export const AnalyticsEvent =
  mongoose.models.AnalyticsEvent ||
  mongoose.model('AnalyticsEvent', analyticsEventSchema);
