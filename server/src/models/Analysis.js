import mongoose from 'mongoose';

const termSchema = new mongoose.Schema(
  {
    value: { type: String, default: null },
    sourceQuote: { type: String, default: null },
    quoteFound: { type: Boolean, default: null },
  },
  { _id: false }
);

const keyTermsSchema = new mongoose.Schema(
  {
    rent: termSchema,
    securityDeposit: termSchema,
    lockInPeriod: termSchema,
    noticePeriod: termSchema,
    rentIncrease: termSchema,
    maintenanceCharges: termSchema,
    repairs: termSchema,
  },
  { _id: false }
);

const analysisSchema = new mongoose.Schema(
  {
    fileName: { type: String, required: true, trim: true, maxlength: 255 },
    pages: { type: Number, required: true, min: 1 },
    language: { type: String, enum: ['en', 'hi'], required: true },
    summary: { type: String, default: null },
    terms: { type: keyTermsSchema, default: null },
  },
  { timestamps: true }
);

export const Analysis = mongoose.model('Analysis', analysisSchema);
