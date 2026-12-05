import type { Request, Response, NextFunction } from 'express';
import { loginUser } from '../services/auth.service.js';
import type { LoginInput } from '../schemas/auth.schema.js';

export async function loginController(req: Request<{}, {}, LoginInput>, res: Response, next: NextFunction) {

    try {
        const { email, password } = req.body;

        // Call the loginUser function from auth.service.ts
        const user = await loginUser(email, password);

        // Return the user details (excluding password hash)
        res.status(200).json({
            message: "Login successful",
            token: user.accessToken,
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        next(error);
    }  
}