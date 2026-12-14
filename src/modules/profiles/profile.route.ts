import { Router } from "express";
import authrzMiddleware from '../../middleware/auth.middleware';
import { UserRole } from "../../types/role.type";

const router = Router();
      router.post("/", authrzMiddleware(UserRole.admin))

export const profilesRouter = router;