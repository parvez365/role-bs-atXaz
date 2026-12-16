import { Router } from "express";
import { authController } from './auth.controller';

const router = Router();
      router.post("/signup", authController.signupUser);
      router.post("/login", authController.loginUser);
      router.post("/refresh", authController.generateToken);

export const authRouter = router;