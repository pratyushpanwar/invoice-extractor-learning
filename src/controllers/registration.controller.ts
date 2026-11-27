import type { Request, Response, NextFunction } from 'express';
import type { RegistrationInput } from '../schemas/auth.schema.js';
import { registerUser } from '../services/auth.service.js';

export async function registerController(req: Request<{}, {}, RegistrationInput>, res: Response, next: NextFunction){
    try {

        const { name, email, password } = req.body;

        // call registration service
        const user = await registerUser(name, email, password);

        // send response
        
        res.status(201).json(user);
    } catch (error) {
        next(error);
    }
}