import jwt from "jsonwebtoken";

function getJwtSecret(): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error("JWT_SECRET is not defined in the environment variables.");
    }
    return secret;
}

export function generateAccessToken(userId: string): string{
    const payload = { 
        sub: userId
    };

    const options: jwt.SignOptions = {
        expiresIn: '1h'
    };

    return jwt.sign(payload, getJwtSecret(), options)
}

export function verifyAccessToken(token: string): string {
    const decoded = jwt.verify(token, getJwtSecret());

    if (typeof decoded === "string" || typeof decoded.sub !== "string") {
        throw new Error("Invalid token");
    }

    return decoded.sub;
}
