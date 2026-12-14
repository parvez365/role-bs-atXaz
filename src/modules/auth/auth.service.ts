import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { IUser } from "./auth.interface";
import { pool } from "../../config/db";
import config from '../../config/env';

const signupUserIntoDB = async (payload: IUser) => {
    const { name, email, password, role } = payload;
    const hashPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(`
        INSERT INTO users (name, email, password, role)
        VALUES ($1, $2, $3, COALESCE($4, 'user'))
        RETURNING *
    `, [name, email.trim().toLocaleLowerCase(), hashPassword, role]);

    delete result.rows[0].password
    return result;
};

const loginUserFromDB = async (payload: { email: string, password: string }) => {
    const { email, password } = payload;

    const user = await pool.query(`
        SELECT * FROM users
        WHERE email = $1
    `, [email.trim().toLocaleLowerCase()]);

    if (user.rows.length === 0) {
        const err: any = new Error("Invalid email or password !");
        err.status = 401;
        throw err;
    }

    const isPasswordValid = await bcrypt.compare(password, user.rows[0].password);
    if (!isPasswordValid) {
        const err: any = new Error("Invalid email or password !");
        err.status = 401;
        throw err;
    }

    if (user.rows[0].is_active === false) {
        const err: any = new Error("Account is inactive !");
        err.status = 401;
        throw err;
    }

    const jwtPayload = {
        id: user.rows[0].id,
        name: user.rows[0].name,
        email: user.rows[0].email,
        role: user.rows[0].role
    };
    
    delete user.rows[0].password;
    const token = jwt.sign(jwtPayload, config.jwtSecret, { expiresIn: '1h' });
    return { token, user: user.rows[0] };
};

export const authService = {
    signupUserIntoDB,
    loginUserFromDB
}