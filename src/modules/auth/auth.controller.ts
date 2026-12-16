import type { Request, Response } from "express";
import { authService } from './auth.service';


const signupUser = async (req: Request, res: Response) => {
    try {
        const result = await authService.signupUserIntoDB(req.body)

        res.status(201).json({
            success: true,
            message: "User registered successfully !",
            data: result.rows[0]
        })
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error?.message,
            error: error
        })
    }
};

const loginUser = async (req: Request, res: Response) => {
    try {
        const result = await authService.loginUserFromDB(req.body)

        const {refreshToken} = result
        res.cookie("refreshToken", refreshToken, {
            secure: false,
            httpOnly: true,
            sameSite: "lax",
            // maxAge:
            path: "/",
            domain: "localhost"
        })

        res.status(200).json({
            success: true,
            message: "Login successful !",
            data: result
        })
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error?.message,
            error: error
        })
    }
};

const generateToken = async (req: Request, res: Response) => {
    try {
        const result = await authService.generateTokenFromDB(req.cookies.refreshToken)

        res.status(200).json({
            success: true,
            message: "Access token generated successfully !",
            data: result
        })
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error?.message,
            error: error
        })
    }
};

export const authController = {
    signupUser,
    loginUser,
    generateToken
}