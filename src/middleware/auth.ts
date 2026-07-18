import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload }  from 'jsonwebtoken';
import dotenv  from 'dotenv';
import { pool } from "../db";
import config from "../config";

dotenv.config()
const auth= (...roles: any ) =>{
    return async (req: Request, res:Response, next: NextFunction) =>{
        
        try {
            const accessToken = req.headers.authorization;
            if(!accessToken){
                res.status(401).json({
                    success: false,
                    message: "Unauthorized access!"
                })
            }
            const decoded = jwt.verify(accessToken as string, config.secret as string) as JwtPayload

            const userData = await pool.query(`SELECT * FROM users WHERE email=$1`, [decoded.email])
            const user = userData.rows[0]
            if(!userData.rows[0]){
                res.status(401).json({
                    success: false,
                    message: "User Not Found!"
                })
            }
            if(roles.length && !roles.includes(user.role))
            {
                res.status(403).json({
                    success: false,
                    message: "Forbidden!!,This role have no access!"
                })
            }
            req.user = decoded
            next()
        } catch (error) {
            next(error)
            
        }
    }
}

export default auth