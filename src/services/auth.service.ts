import { pool } from "../config/db.js";
import { hashPassword, verifyPassword } from '../utils/password.js';
import { AppError } from "../utils/AppError.js";
import { generateAccessToken } from "../utils/jwt.js";


export async function registerUser(name: string, email: string , password: string){

    const client = await pool.connect();
    let transactionStarted = false;
    try {
        //check if user exists
        await client.query('BEGIN');
        transactionStarted = true;
        const doesExist = await client.query(
            `SELECT EXISTS (
            SELECT 1
            FROM users
            WHERE email = $1
        );`,
            [email]
        );

        const result = doesExist.rows[0].exists;

        //error if email already exists
        if(result) throw new AppError("Email already exists", 409);

        //do hashing
        const hashed = await hashPassword(password);
        // save details in db
        
        const user = await client.query(
            `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email;`,
            [name, email, hashed]
        )
        await client.query('COMMIT');
        transactionStarted = false;

        //return creatted user
        return user.rows[0];
    } catch (error) {
        if(transactionStarted) {
            try {
                await client.query('ROLLBACK');
            } catch (rollbackError) {
                console.error('Rollback failed:', rollbackError);
            }
        }
        throw error;
    } finally {
        client.release();
    }
}

export async function loginUser(email: string, password: string) {
    const client = await pool.connect();
    try {
        const user = await client.query(
            `SELECT id, name, email, password_hash FROM users WHERE email = $1`,
            [email]
        );

        if (user.rows.length === 0) {
            throw new AppError("Invalid email or password", 401);
        }

        const hashedPassword = user.rows[0].password_hash;
        const isMatch = await verifyPassword(password, hashedPassword);

        if (!isMatch) {
            throw new AppError("Invalid email or password", 401);
        }

        const accessToken = generateAccessToken(user.rows[0].id)

        return {
            id: user.rows[0].id,
            name: user.rows[0].name,
            email: user.rows[0].email,
            accessToken
        };
    } finally {
        client.release();
    }
}