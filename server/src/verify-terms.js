import { quoteAppears } from "./check-quotes.js";

export function verifyTerms(terms,text) {
   const verified = {};
   for (const [key,term] of Object.entries(terms)) {
    const quoteFound =
      term.sourceQuote === null ? null : quoteAppears(term.sourceQuote, text);
    verified[key] = {...term, quoteFound };
   }
   return verified;
} 