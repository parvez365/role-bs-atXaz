import bcrypt from "bcryptjs";
import { pool } from "../../config/db";
import type { IUser } from "./auth.interface";

const signupUserIntoDB = async (payload: IUser) => {
    const { name, email, password } = payload;
    const hashPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(`
        INSERT INTO users (name, email, password)
        VALUES ($1, $2, $3)
        RETURNING *
    `, [name, email.trim().toLocaleLowerCase(), hashPassword])

    delete result.rows[0].password
    return result;
};

export const authService = {
    signupUserIntoDB
}