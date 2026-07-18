import type { Request, Response } from "express"
import { userService } from "./user.service"

const getAllUser = async(req: Request, res: Response) =>{
    try {
        const result = await userService.getUsersFromDB()
        
        res.status(400).json({
        success : true,
        data: result.rows
    })
    } catch (error: any) {
        res.status(401).json({
            success : false,
            message: error.message,
            data: error
        })
    }
}



export const userController = {
    getAllUser,
}