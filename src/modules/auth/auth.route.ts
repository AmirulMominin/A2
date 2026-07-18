import { Router } from "express";
import { authController } from "./authController";

const router = Router()


router.post('/signup', authController.createAUser)
router.post('/login', authController.userLogin)

export const authRoute = router