import type { Request, Response, NextFunction } from "express";
import { extractInvoice } from "../services/gemini.service.js";
import type { ExtractInvoiceRequest } from "../schemas/extraction.schema.js";
import { AppError } from "../utils/AppError.js";

export async function createExtraction(req: Request<{}, {}, ExtractInvoiceRequest>, res: Response, next: NextFunction) {
    try {
        if(!req.userId){
            throw new AppError("Unauthenticated",401)
        }
        const { invoiceText } = req.body;
    
        const extractedInvoice = await extractInvoice(invoiceText);
        
        return res.status(200).json({ success: true, data: extractedInvoice });
    } catch (error) {
        next(error)
    }
}

