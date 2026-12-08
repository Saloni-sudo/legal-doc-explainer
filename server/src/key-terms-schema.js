import { z } from 'zod';

const termSchema = z.object({
    value : z
    .string()
    .min(1)
    .nullable()
    .describe( 'Short plain answer, e.g. "₹18,000 per month". null if not mentioned.'),
    sourceQuote : z
    .string()
    .min(1)
    .nullable()
    .describe('The exact sentence copied word-for-word from the agreement. null if not mentioned.'),
});

export const keyTermsSchema = z.object({
    rent : termSchema,
    securityDeposit: termSchema,
    lockInPeriod: termSchema,
    noticePeriod: termSchema,
    rentIncrease: termSchema,
    maintenanceCharges: termSchema,
    repairs: termSchema,
});