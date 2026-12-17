 
            import { createRequire } from 'module';
            const require = createRequire(import.meta.url);
        
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// src/app.ts
var import_express3 = __toESM(require("express"), 1);
var import_cors = __toESM(require("cors"), 1);
var import_cookie_parser = __toESM(require("cookie-parser"), 1);

// src/middleware/logger.middleware.ts
var import_fs = __toESM(require("fs"), 1);
var logger = (req, res, next) => {
  const logged = `
Method: ${req.method} | URL: ${req.url} | Time: ${(/* @__PURE__ */ new Date()).toLocaleString()}`;
  import_fs.default.appendFile("logger.txt", logged, (err) => {
    console.error(err);
  });
  next();
};
var logger_middleware_default = logger;

// src/modules/profiles/profile.route.ts
var import_express = require("express");

// src/types/role.type.ts
var UserRole = {
  admin: "admin",
  agent: "agent"
};

// src/config/db.ts
var import_pg = require("pg");

// src/config/env.ts
var import_dotenv = __toESM(require("dotenv"), 1);
var import_path = __toESM(require("path"), 1);
import_dotenv.default.config({ path: import_path.default.join(process.cwd(), ".env") });
var config = {
  port: process.env.PORT,
  connectionString: process.env.DATABASE_URL,
  jwtAccessSecret: process.env.ACCESS_SECRET,
  jwtRefreshSecret: process.env.REFRESH_SECRET
};
var env_default = config;

// src/config/db.ts
var pool = new import_pg.Pool({
  connectionString: env_default.connectionString
});
var initDB = async () => {
  const time = (/* @__PURE__ */ new Date()).toLocaleString();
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
    console.log(`Database is running at: ${time}`);
  } catch (error) {
    console.error(error);
  }
};

// src/modules/profiles/profile.service.ts
var createProfileIntoDB = async (payload, user_id) => {
  const { age, gender, phone, address } = payload;
  const result = await pool.query(`
        INSERT INTO profiles (user_id, age, gender, phone, address)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
    `, [user_id, age, gender, phone, address]);
  return result;
};
var profileService = {
  createProfileIntoDB
};

// src/modules/profiles/profile.controller.ts
var createProfile = async (req, res) => {
  try {
    const result = await profileService.createProfileIntoDB(req.body, req.user?.id);
    res.status(201).json({
      success: true,
      message: "Profile created successfully !",
      data: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error
    });
  }
};
var profileController = {
  createProfile
};

// src/middleware/auth.middleware.ts
var import_jsonwebtoken = __toESM(require("jsonwebtoken"), 1);
var authMiddleware = (...roles) => {
  return async (req, res, next) => {
    try {
      const token = req.headers.authorization;
      if (!token) {
        return res.status(401).json({
          success: false,
          message: "Authorization header is missing !"
        });
      }
      ;
      const decodedToken = import_jsonwebtoken.default.verify(token, env_default.jwtAccessSecret);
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
      if (roles.length && !roles.includes(user.rows[0].role)) {
        return res.status(403).json({
          success: false,
          message: "You are not authorized to access this resource !"
        });
      }
      req.user = decodedToken;
      next();
    } catch (error) {
      next(error);
    }
  };
};
var auth_middleware_default = authMiddleware;

// src/modules/profiles/profile.route.ts
var router = (0, import_express.Router)();
router.post("/", auth_middleware_default(UserRole.admin), profileController.createProfile);
var profilesRouter = router;

// src/modules/auth/auth.route.ts
var import_express2 = require("express");

// src/modules/auth/auth.service.ts
var import_bcryptjs = __toESM(require("bcryptjs"), 1);
var import_jsonwebtoken2 = __toESM(require("jsonwebtoken"), 1);
var signupUserIntoDB = async (payload) => {
  const { name, email, password, role } = payload;
  const hashPassword = await import_bcryptjs.default.hash(password, 10);
  const result = await pool.query(`
        INSERT INTO users (name, email, password, role)
        VALUES ($1, $2, $3, COALESCE($4, 'agent'))
        RETURNING *
    `, [name, email.trim().toLocaleLowerCase(), hashPassword, role]);
  delete result.rows[0].password;
  return result;
};
var loginUserFromDB = async (payload) => {
  const { email, password } = payload;
  const user = await pool.query(`
        SELECT * FROM users
        WHERE email = $1
    `, [email.trim().toLocaleLowerCase()]);
  if (user.rows.length === 0) {
    const err = new Error("Invalid email or password !");
    err.status = 401;
    throw err;
  }
  const isPasswordValid = await import_bcryptjs.default.compare(password, user.rows[0].password);
  if (!isPasswordValid) {
    const err = new Error("Invalid email or password !");
    err.status = 401;
    throw err;
  }
  if (user.rows[0].is_active === false) {
    const err = new Error("Account is inactive !");
    err.status = 401;
    throw err;
  }
  const jwtPayload = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
    role: user.rows[0].role
  };
  delete user.rows[0].password;
  const accessToken = import_jsonwebtoken2.default.sign(jwtPayload, env_default.jwtAccessSecret, { expiresIn: "1h" });
  const refreshToken = import_jsonwebtoken2.default.sign(jwtPayload, env_default.jwtRefreshSecret, { expiresIn: "7d" });
  return { accessToken, refreshToken, user: user.rows[0] };
};
var generateTokenFromDB = async (refreshToken) => {
  if (!refreshToken) {
    const err = new Error("Authorization header is missing !");
    err.status = 401;
    throw err;
  }
  ;
  const decoded = import_jsonwebtoken2.default.verify(refreshToken, env_default.jwtRefreshSecret);
  const user = await pool.query(`
        SELECT * FROM users
        WHERE email = $1
    `, [decoded.email]);
  if (user.rows.length === 0) {
    const err = new Error("Invalid refresh token !");
    err.status = 401;
    throw err;
  }
  if (!user.rows[0].is_active) {
    const err = new Error("Account is inactive !");
    err.status = 401;
    throw err;
  }
  const jwtPayload = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
    role: user.rows[0].role
  };
  delete user.rows[0].password;
  const accessToken = import_jsonwebtoken2.default.sign(jwtPayload, env_default.jwtAccessSecret, { expiresIn: "1h" });
  const newRefreshToken = import_jsonwebtoken2.default.sign(jwtPayload, env_default.jwtRefreshSecret, { expiresIn: "7d" });
  return { accessToken, newRefreshToken, user: user.rows[0] };
};
var authService = {
  signupUserIntoDB,
  loginUserFromDB,
  generateTokenFromDB
};

// src/modules/auth/auth.controller.ts
var signupUser = async (req, res) => {
  try {
    const result = await authService.signupUserIntoDB(req.body);
    res.status(201).json({
      success: true,
      message: "User registered successfully !",
      data: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error
    });
  }
};
var loginUser = async (req, res) => {
  try {
    const result = await authService.loginUserFromDB(req.body);
    res.cookie("refreshToken", result.refreshToken, {
      secure: false,
      httpOnly: true,
      sameSite: "lax",
      // maxAge:
      path: "/",
      domain: "localhost"
    });
    res.status(200).json({
      success: true,
      message: "Login successful !",
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error
    });
  }
};
var generateToken = async (req, res) => {
  try {
    const result = await authService.generateTokenFromDB(req.cookies.refreshToken);
    res.status(200).json({
      success: true,
      message: "Access token generated successfully !",
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error
    });
  }
};
var authController = {
  signupUser,
  loginUser,
  generateToken
};

// src/modules/auth/auth.route.ts
var router2 = (0, import_express2.Router)();
router2.post("/signup", authController.signupUser);
router2.post("/login", authController.loginUser);
router2.post("/refresh", authController.generateToken);
var authRouter = router2;

// src/middleware/globalErrorHandler.ts
var globalErrorHandler = ((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: err.message || "Internal Server Error"
  });
});
var globalErrorHandler_default = globalErrorHandler;

// src/app.ts
var app = (0, import_express3.default)();
var corsOptions = {
  origin: ["http://localhost:3000"],
  optionsSuccessStatus: 200
};
app.use((0, import_cors.default)(corsOptions));
app.use((0, import_cookie_parser.default)());
app.use(import_express3.default.text());
app.use(import_express3.default.json());
app.use(import_express3.default.urlencoded({ extended: true }));
app.use(logger_middleware_default);
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/profiles", profilesRouter);
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "This is root route !",
    author: "pz"
  });
});
app.use(globalErrorHandler_default);
var app_default = app;

// src/server.ts
var serverConnect = () => {
  try {
    initDB();
    app_default.listen(env_default.port, () => {
      console.log(`Server is running on PORT: ${env_default.port}`);
    });
  } catch (error) {
    console.error("Failed server connect !", error);
  }
};
serverConnect();
//# sourceMappingURL=server.cjs.map