import type { Request, Response } from "express"
import { issueService } from "./issue.service"
import type { JwtPayload } from "jsonwebtoken"
import sendResponse from '../../utility/sendResponse';

const getAllIssue = async(req : Request, res: Response) =>{
    try {
        const result = await issueService.getAllIssueFromDB()
        sendResponse(res,{
        statusCode:200,
        success: true,
        message:"Issues retrived successfully",
        data: result.rows
    })
    } catch (error: any) {
        res.status(500).json({
            success : false,
            message: error.message,
            data: error
        })
    }
}


const postAIssue = async(req:Request,res: Response) =>{
    const {title, description, type} = req.body
    const {id} = req.user as JwtPayload
    const issue = {title, description, type, reporter_id: id}
    try {
        const result = await issueService.createAIssue(issue)
        
        sendResponse(res,{
        statusCode:201,
        success: true,
        message:"Issue Posted successfully",
        data: result.rows[0]
    })
    
        
    } catch (error: any) {
        sendResponse(res,{
        statusCode:500,
        success: false,
        message:error.message,
        data: error
    })
    }
   
}

const getSingleIssue = async(req:Request, res: Response) =>{
    const {id} = req.params
    
    try {
        const result = await issueService.getSingleIssueFromDB(Number(id))
        if(result.rowCount === 0){
        sendResponse(res,{
        statusCode:404,
        success: false,
        message:"Issue Not Found"
    })
    }
        sendResponse(res,{
        statusCode:200,
        success: true,
        message:"Single issue retrived successfully",
        data: result.rows[0]
    })
    } catch (error:any) {
        sendResponse(res,{
        statusCode:500,
        success: false,
        message:error.message,
        data: error
    })
    }
}

const updateAnIssue = async(req: Request,res: Response) =>{
    const {id} = req.params
    const user_id = req.user?.id
    console.log(id)
    console.log(typeof user_id)
    // await issueService.updateAnIssue(Number(id), req.body, user_id)
    try {
        const result = await issueService.updateAnIssue(Number(id), req.body, user_id)
        
        sendResponse(res,{
        statusCode:200,
        success: true,
        message:"Issue Updated successfully"
    })
    } catch (error:any) {
        sendResponse(res,{
        statusCode:500,
        success: false,
        message:error.message,
        data: error
    })
    }
}


const deleteAnIssue = async(req:Request, res: Response)=>{
    const {id} = req.params
    try {
        const result = await issueService.deleteIssueFromDB(Number(id))
        if(result.rowCount === 0){
        sendResponse(res,{
        statusCode:404,
        success: false,
        message:"Issue Not Found"
    })
    }
    sendResponse(res,{
        statusCode:200,
        success: true,
        message:"Issue Deleted successfully"
    })
    } catch (error:any) {
        sendResponse(res,{
        statusCode:500,
        success: false,
        message:error.message,
        data: error
    })
    }
}

export const issueController = {
    getAllIssue,
    postAIssue,
    getSingleIssue,
    updateAnIssue,
    deleteAnIssue
}