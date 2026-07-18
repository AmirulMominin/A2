import type { Request, Response } from "express"
import { authService } from "./authService"
const createAUser = async(req: Request, res: Response) =>{
    try {
        const result = await authService.createAUserIntoDB(req.body)

        res.status(400).json({
        success : true,
        message: "User Login Success",
        data: result
    })

    } catch (error: any) {
        res.status(401).json({
            success : false,
            message: error.message,
            data: error
        })
    }
}

const userLogin = async(req: Request, res: Response) =>{
    const result = await authService.userLogin(req.body)
    res.status(200).json({
        success: true,
        message:"Login Successful",
        data: {result}
    })

}

export const authController = {
    createAUser,
    userLogin
}