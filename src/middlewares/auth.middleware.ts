import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError.js';
import { verifyAccessToken } from '../utils/jwt.js';


export function authMiddeware(req: Request, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;
    
    if(!authHeader){
        return next(new AppError("Auth Header missing", 401));
    }

    const match = authHeader.match(/^Bearer\s+(.+)$/i);

    if(!match) {
        return next( new AppError("Invalid auth Format", 401));
    }

    const token = match[1];

    let userId;

    try {
        userId =verifyAccessToken(token);
    } catch (error) {
        return next(new AppError("Invalid or expired token", 401));
    }

    req.userId = userId;

    next();
}


