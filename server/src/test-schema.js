import { keyTermsSchema } from './key-terms-schema.js';


const empty = { value: null, sourceQuote: null };


const good = {
  rent: { value: '₹18,000 per month', sourceQuote: 'The monthly rent shall be Rs. 18,000.' },
  securityDeposit: empty,
  lockInPeriod: empty,
  noticePeriod: empty,
  rentIncrease: empty,
  maintenanceCharges: empty,
  repairs: empty,
};

const missingKey = { ...good };
delete missingKey.repairs;

const wrongType = { ...good, rent: { value: 18000, sourceQuote: null } };
const emptyString = { ...good, noticePeriod: { value: '', sourceQuote: '' } };

function check(label, data) {
  const result = keyTermsSchema.safeParse(data);
  if (result.success) {
    console.log(`✅ ${label}: valid`);
  } else {
    console.log(`❌ ${label}: invalid`);
    for (const issue of result.error.issues) {
      console.log(`   - ${issue.path.join('.')}: ${issue.message}`);
    }
  }
}

check('good', good);
check('missing key', missingKey);
check('wrong type', wrongType);
check('empty string', emptyString);