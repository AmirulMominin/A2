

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
var import_express4 = __toESM(require("express"), 1);

// src/modules/user/user.route.ts
var import_express = require("express");

// src/db/index.ts
var import_pg = require("pg");

// src/config/index.ts
var import_dotenv = __toESM(require("dotenv"), 1);
import_dotenv.default.config();
var config_default = {
  port: process.env.port,
  dbConnectionString: process.env.dbConnectionString,
  secret: process.env.secret
};

// src/db/index.ts
var pool = new import_pg.Pool({
  connectionString: config_default.dbConnectionString
});
var initDB = async () => {
  try {
    await pool.query(`CREATE TABLE IF NOT EXISTS users(
            id SERIAL PRIMARY KEY,
            name VARCHAR(30),
            email VARCHAR(30) UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role VARCHAR(20) DEFAULT 'contributor' CHECK (type IN ('contributor', 'maintainer')),

            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
            )
            `);
    await pool.query(`CREATE TABLE IF NOT EXISTS issues (
    id SERIAL PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('bug', 'feature_request')),
    status VARCHAR(20) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved')),
    reporter_id INTEGER, -- no REFERENCES clause, no FK constraint
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);`);
    console.log("Database Connected");
  } catch (error) {
    console.log(error);
  }
};

// src/modules/user/user.service.ts
var import_bcrypt = __toESM(require("bcrypt"), 1);
var getUsersFromDB = async () => {
  const result = await pool.query(`SELECT * FROM users`);
  return result;
};
var createAUserIntoDB = async (data) => {
  const { name, email, password, role } = data;
  const bcPassword = await import_bcrypt.default.hash(password, 10);
  const result = await pool.query(`INSERT INTO users(name, email, password, role) VALUES($1, $2,$3,COALESCE($4,'contributor')) RETURNING *`, [name, email, bcPassword, role]);
  delete result.rows[0].password;
  return result;
};
var userService = {
  getUsersFromDB,
  createAUserIntoDB
};

// src/modules/user/user.controller.ts
var getAllUser = async (req, res) => {
  try {
    const result = await userService.getUsersFromDB();
    res.status(400).json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message,
      data: error
    });
  }
};
var userController = {
  getAllUser
};

// src/middleware/auth.ts
var import_jsonwebtoken = __toESM(require("jsonwebtoken"), 1);
var import_dotenv2 = __toESM(require("dotenv"), 1);
import_dotenv2.default.config();
var auth = (...roles) => {
  return async (req, res, next) => {
    try {
      const accessToken = req.headers.authorization;
      if (!accessToken) {
        res.status(401).json({
          success: false,
          message: "Unauthorized access!"
        });
      }
      const decoded = import_jsonwebtoken.default.verify(accessToken, config_default.secret);
      const userData = await pool.query(`SELECT * FROM users WHERE email=$1`, [decoded.email]);
      const user = userData.rows[0];
      if (!userData.rows[0]) {
        res.status(401).json({
          success: false,
          message: "User Not Found!"
        });
      }
      if (roles.length && !roles.includes(user.role)) {
        res.status(403).json({
          success: false,
          message: "Forbidden!!,This role have no access!"
        });
      }
      req.user = decoded;
      next();
    } catch (error) {
      next(error);
    }
  };
};
var auth_default = auth;

// src/modules/user/user.route.ts
var router = (0, import_express.Router)();
router.get("/", auth_default("job"), userController.getAllUser);
var userRoute = router;

// src/modules/auth/auth.route.ts
var import_express2 = require("express");

// src/modules/auth/authService.ts
var import_bcrypt2 = __toESM(require("bcrypt"), 1);
var import_jsonwebtoken2 = __toESM(require("jsonwebtoken"), 1);
var import_dotenv3 = __toESM(require("dotenv"), 1);
import_dotenv3.default.config();
var createAUserIntoDB2 = async (data) => {
  const { name, email, password, role } = data;
  const bcPassword = await import_bcrypt2.default.hash(password, 10);
  const result = await pool.query(`INSERT INTO users(name, email, password, role) VALUES($1, $2,$3,COALESCE($4,'contributor')) RETURNING *`, [name, email, bcPassword, role]);
  delete result.rows[0].password;
  return result;
};
var userLogin = async (payLoad) => {
  const { email, password } = payLoad;
  const result = await pool.query(`SELECT * FROM users where email=$1`, [email]);
  const user = result.rows[0];
  const passwordMatch = await import_bcrypt2.default.compare(password, user.password);
  if (!user) {
    throw new Error("Wrong Credientials!");
  }
  if (!passwordMatch) {
    throw new Error("Wrong Credientials!");
  }
  const jwtPayload = {
    name: user.name,
    email: user.email,
    role: user.role,
    id: user.id
  };
  const accessToken = import_jsonwebtoken2.default.sign(jwtPayload, process.env.secret, {
    expiresIn: "1d"
  });
  delete user.password;
  return { accessToken, user };
};
var authService = {
  userLogin,
  createAUserIntoDB: createAUserIntoDB2
};

// src/modules/auth/authController.ts
var createAUser = async (req, res) => {
  try {
    const result = await authService.createAUserIntoDB(req.body);
    res.status(400).json({
      success: true,
      message: "User Login Success",
      data: result
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message,
      data: error
    });
  }
};
var userLogin2 = async (req, res) => {
  const result = await authService.userLogin(req.body);
  res.status(200).json({
    success: true,
    message: "Login Successful",
    data: { result }
  });
};
var authController = {
  createAUser,
  userLogin: userLogin2
};

// src/modules/auth/auth.route.ts
var router2 = (0, import_express2.Router)();
router2.post("/signup", authController.createAUser);
router2.post("/login", authController.userLogin);
var authRoute = router2;

// src/modules/issue/issue.route.ts
var import_express3 = require("express");

// src/modules/issue/issue.service.ts
var getAllIssueFromDB = async () => {
  const result = await pool.query(`SELECT * FROM issues`);
  return result;
};
var createAIssue = async (payLoad) => {
  const { title, description, type, status, reporter_id } = payLoad;
  const result = await pool.query(`INSERT INTO issues(title, description, type, status, reporter_id) VALUES($1, $2,$3,COALESCE($4,'open'),$5) RETURNING *`, [title, description, type, status, reporter_id]);
  return result;
};
var getSingleIssueFromDB = async (iid) => {
  const result = await pool.query(`SELECT * FROM issues WHERE id=$1`, [iid]);
  const user = await pool.query(`SELECT * FROM users WHERE id=$1`, [result.rows[0].reporter_id]);
  const { id, name, role } = user.rows[0];
  const reporter = { id, name, role };
  result.rows[0].reporter = reporter;
  return result;
};
var updateAnIssue = async (iid, payLoad, uid) => {
  const result = await pool.query(`SELECT * FROM issues WHERE id=$1`, [iid]);
  const userData = await pool.query(`SELECT * FROM users WHERE id=$1`, [uid]);
  const issue = result.rows[0];
  const user = userData.rows[0];
  const { title, description, type } = payLoad;
  console.log(uid, user.id, issue.reporter_id);
  if (user.role === "contributor" && issue.reporter_id !== uid) {
    throw new Error("You are a contributor and this is not your issue. You can not update");
  }
  if (user.role === "contributor" && issue.status !== "open") {
    throw new Error("You are a contributor and the status is not open. You can not update the info");
  }
  const update = await pool.query(`UPDATE issues SET 
        title=COALESCE($1,title), 
        description=COALESCE($2,description),
        type=COALESCE($3,type)

        WHERE id=$4 RETURNING *`, [title, description, type, iid]);
  return update;
};
var deleteIssueFromDB = async (id) => {
  const result = await pool.query(`DELETE FROM issues WHERE id=$1`, [id]);
  return result;
};
var issueService = {
  getAllIssueFromDB,
  createAIssue,
  getSingleIssueFromDB,
  updateAnIssue,
  deleteIssueFromDB
};

// src/utility/sendResponse.ts
var sendResponse = (res, data) => {
  res.status(data.statusCode).json(
    {
      success: data.success,
      message: data.message,
      data: data.data,
      error: data.error
    }
  );
};
var sendResponse_default = sendResponse;

// src/modules/issue/issue.controller.ts
var getAllIssue = async (req, res) => {
  try {
    const result = await issueService.getAllIssueFromDB();
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Issues retrived successfully",
      data: result.rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: error
    });
  }
};
var postAIssue = async (req, res) => {
  const { title, description, type } = req.body;
  const { id } = req.user;
  const issue = { title, description, type, reporter_id: id };
  try {
    const result = await issueService.createAIssue(issue);
    sendResponse_default(res, {
      statusCode: 201,
      success: true,
      message: "Issue Posted successfully",
      data: result.rows[0]
    });
  } catch (error) {
    sendResponse_default(res, {
      statusCode: 500,
      success: false,
      message: error.message,
      data: error
    });
  }
};
var getSingleIssue = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await issueService.getSingleIssueFromDB(Number(id));
    if (result.rowCount === 0) {
      sendResponse_default(res, {
        statusCode: 404,
        success: false,
        message: "Issue Not Found"
      });
    }
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Single issue retrived successfully",
      data: result.rows[0]
    });
  } catch (error) {
    sendResponse_default(res, {
      statusCode: 500,
      success: false,
      message: error.message,
      data: error
    });
  }
};
var updateAnIssue2 = async (req, res) => {
  const { id } = req.params;
  const user_id = req.user?.id;
  console.log(id);
  console.log(typeof user_id);
  try {
    const result = await issueService.updateAnIssue(Number(id), req.body, user_id);
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Issue Updated successfully"
    });
  } catch (error) {
    sendResponse_default(res, {
      statusCode: 500,
      success: false,
      message: error.message,
      data: error
    });
  }
};
var deleteAnIssue = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await issueService.deleteIssueFromDB(Number(id));
    if (result.rowCount === 0) {
      sendResponse_default(res, {
        statusCode: 404,
        success: false,
        message: "Issue Not Found"
      });
    }
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Issue Deleted successfully"
    });
  } catch (error) {
    sendResponse_default(res, {
      statusCode: 500,
      success: false,
      message: error.message,
      data: error
    });
  }
};
var issueController = {
  getAllIssue,
  postAIssue,
  getSingleIssue,
  updateAnIssue: updateAnIssue2,
  deleteAnIssue
};

// src/modules/issue/issue.route.ts
var router3 = (0, import_express3.Router)();
router3.get("/", issueController.getAllIssue);
router3.post("/", auth_default("contributor", "maintainer"), issueController.postAIssue);
router3.get("/:id", issueController.getSingleIssue);
router3.patch("/:id", auth_default("contributor", "maintainer"), issueController.updateAnIssue);
router3.delete("/:id", auth_default("maintainer"), issueController.deleteAnIssue);
var issueRoute = router3;

// src/app.ts
var app = (0, import_express4.default)();
app.use(import_express4.default.json());
app.use("/api/users", userRoute);
app.use("/api/auth/", authRoute);
app.use("/api/issues", issueRoute);
app.get("/", (req, res) => {
  res.send("Hello World!");
});
var app_default = app;

// src/server.ts
var port = config_default.port;
app_default.listen(port, () => {
  initDB();
  console.log(`Example app listening on port ${port}`);
});
//# sourceMappingURL=server.cjs.map