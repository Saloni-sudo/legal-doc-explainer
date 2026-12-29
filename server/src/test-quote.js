import { quoteAppears } from './check-quotes.js';

console.log(quoteAppears('shall--(a) not', 'shall--\n  (a) not'));  // spacing differs
console.log(quoteAppears("three months' rent", "two months' rent")); // number changed
console.log(quoteAppears('   ', 'any text'));                        // blank quote