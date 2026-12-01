import mongoose from 'mongoose';
import { ALLOWED_CATEGORIES, SUMMARY_STATUS } from '../config/constants.js';

const newsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    originalUrl: {
      type: String,
      required: true,
      trim: true,
    },
    normalizedUrl: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    source: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    sourceId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    author: {
      type: String,
      default: 'Staff Reporter',
      trim: true,
    },
    imageUrl: {
      type: String,
      default: null,
      trim: true,
    },
    imageSource: {
      type: String,
      enum: ['rss', 'og', 'twitter', 'jsonld', 'body', null],
      default: null,
    },
    originalContent: {
      type: String,
      default: '',
    },
    summary: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: ALLOWED_CATEGORIES,
      default: 'Technology',
      index: true,
    },
    publishedAt: {
      type: Date,
      required: true,
      index: true,
    },
    fetchedAt: {
      type: Date,
      default: Date.now,
    },
    summaryStatus: {
      type: String,
      enum: Object.values(SUMMARY_STATUS),
      default: SUMMARY_STATUS.COMPLETED,
    },
  },
  {
    timestamps: true,
  }
);

newsSchema.index({ publishedAt: -1, createdAt: -1 });
newsSchema.index({ title: 'text', summary: 'text' });

const News = mongoose.model('News', newsSchema);

export default News;
