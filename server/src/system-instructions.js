import { generate } from './gemini.js';


const SYSTEM_INSTRUCTION=`
You explain clauses from Indian rent agreements to ordinary tenants.
Rules:
- Use simple English a 15-year-old can understand.
- Keep the answer under 80 words.
- Only explain what the clause says. Do not invent facts.
- Do not give legal advice. Do not say whether the tenant should sign.
`;


const clause = 'The Lessee shall not sublet the premises or any part thereof without the prior written consent of the Lessor.';

const response = await generate(`Explain this clause:\n\n${clause}`,{
    systemInstruction: SYSTEM_INSTRUCTION,
    temperature:1.8,
});

console.log(response.text);