import express, { type Application, type Request, type Response} from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import logger from './middleware/logger.middleware';
import { profilesRouter } from './modules/profiles/profile.route';
import { authRouter } from './modules/auth/auth.route';
import globalErrorHandler from './middleware/globalErrorHandler';

const app: Application = express();
const corsOptions = {
    origin: ['http://localhost:3000'],
    optionsSuccessStatus: 200
}

app.use(cors(corsOptions));
app.use(cookieParser());
app.use(express.text());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(logger);

app.use("/api/v1/auth", authRouter)
app.use("/api/v1/profiles", profilesRouter)

app.get("/", (req: Request, res: Response) => {
    res.status(200).json({
        success: true,
        message: "This is root route !",
        author: "pz"
    })
});

app.use(globalErrorHandler);

export default app;