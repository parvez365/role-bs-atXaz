import { pool } from "../../config/db";
import type { IProfile } from "./profile.interface";

const createProfileIntoDB = async (payload: IProfile, user_id: number) => {
    const { age, gender, phone, address } = payload;
    const result = await pool.query(`
        INSERT INTO profiles (user_id, age, gender, phone, address)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
    `, [user_id, age, gender, phone, address]);
    return result;
}

export const profileService = {
    createProfileIntoDB
}