import { Pool } from "pg";
import config from './env';

export const pool = new Pool({
    connectionString: config.connectionString,
});

export const initDB = async () => {
    const time = new Date().toLocaleString();
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                is_active BOOLEAN DEFAULT true,
                role VARCHAR(50) DEFAULT 'agent' CHECK (role IN ('agent', 'admin')),

                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            )
        `);

        await pool.query(`
            CREATE TABLE IF NOT EXISTS profiles (
                id SERIAL PRIMARY KEY,
                user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                age INT NOT NULL,
                gender VARCHAR(10) NOT NULL CHECK (gender IN ('male', 'female', 'other')),
                phone VARCHAR(15) NOT NULL,
                address TEXT NOT NULL,

                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            )
        `);
        
        console.log(`Database is running at: ${time}`)
    } catch (error) {
        console.error(error)
    }
};