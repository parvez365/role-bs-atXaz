import type { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import config from '../config/env';
import { pool } from '../config/db';

const auztMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return res.status(401).json({
            success: false,
            message: "Authorization header is missing !"
        });
    };

    const token = authHeader.split(" ")[1];
    const decodedToken = jwt.verify(token, config.jwtSecret) as JwtPayload;

    const user = await pool.query(`
        SELECT * FROM users
        WHERE email = $1
    `, [decodedToken.email]);

    if (user.rows.length === 0) {
        return res.status(401).json({
            success: false,
            message: "User not found !"
        });
    }

    if (!user.rows[0].is_active) {
        return res.status(401).json({
            success: false,
            message: "Account is inactive !"
        });
    }

    req.user = decodedToken;
    next();
};

export default auztMiddleware;