import { Router } from "express";
import { UserRole } from "../../types/role.type";
import { profileController } from './profile.controller';
import authMiddleware from "../../middleware/auth.middleware";

const router = Router();
      router.post("/", authMiddleware(UserRole.admin), profileController.createProfile);

export const profilesRouter = router;