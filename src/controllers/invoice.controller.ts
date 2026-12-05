import type { Request, Response, NextFunction } from "express";
import { getAllInvoices, getInvoice, addInvoice } from "../services/invoice.service.js";
import type { CreateInvoiceInput } from "../schemas/invoice.schema.js";
import { AppError } from "../utils/AppError.js";

export async function getInvoices(req: Request, res: Response, next: NextFunction){
    try {
      if (!req.userId) {
            throw new AppError("Unauthenticated", 401);
        }
      const invoice = await getAllInvoices(req.userId)
  
      return res.status(200).json({
      success: true,
      data: invoice
    });

    } catch (error) {
      next(error);
    }
}

export async function getInvoiceById(req: Request<{id: string}>, res: Response, next: NextFunction){
    try {
      if (!req.userId) {
            throw new AppError("Unauthenticated", 401);
        }
      const invoice = await getInvoice(req.params.id, req.userId)
  
      if (!invoice) {
      throw new AppError("Invoice Not Found", 404);
    }
      return res.status(200).json({
      success: true,
      data: invoice
    });

    } catch (error) {
      next(error);
    }
}

export async function createInvoice(req: Request, res: Response, next: NextFunction){
  try {
    if(!req.userId){
      throw new AppError("Unauthenticated",401)
    }
      const input: CreateInvoiceInput = req.body;
      const invoice = await addInvoice(input, req.userId)
  
      return res.status(201).json({
      success: true,
      data: invoice
    });

  } catch (error) {
    next(error);
  }
}

