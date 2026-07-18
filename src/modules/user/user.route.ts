import {request, Router}  from "express";
import { userController } from "./user.controller";
import auth from "../../middleware/auth";

const router = Router();

router.get('/',auth("job"), userController.getAllUser)



export const userRoute = router