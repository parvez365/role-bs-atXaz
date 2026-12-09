import app from "./app";
import config from "./config/env";
import { initDB } from './config/db';

const serverConnect = () => {
    try {
        initDB()
        app.listen(config.port, () => {
            console.log(`Server is running on PORT: ${config.port}`);
        })
    } catch (error) {
        console.error("Failed server connect !", error);
    }
};
serverConnect();