import { getDocumentProxy, extractText } from 'unpdf';
const MIN_TEXT_LENGTH=200;

export async function extractPdfText(buffer){
    if(buffer.subarray(0,5).toString() !== '%PDF-'){
        return { ok: false, type:'validation', error:'This file is not a real PDF.'};
    }
    try{
        const pdf=await getDocumentProxy(new Uint8Array(buffer));
        const { totalPages,text } = await extractText (pdf ,{ mergePages: true});

        if(text.trim().length<MIN_TEXT_LENGTH){
            return{
                ok : false,
                type : 'validation',
                error : 'No readable text found.This may be a scanned PDF.Photo/scan support is coming soon.',
           };
        }
        
        return { ok: true, text:text.trim(), pages: totalPages};

     } catch (err){
        console.error( 'PDF extraction failed:', err.message);
        return  { ok: false, type: 'validation', error:'Could not read this PDF. It may be damaged or password-protected.' };
    }
}