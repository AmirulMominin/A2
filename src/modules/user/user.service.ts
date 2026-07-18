import { pool } from "../../db"
import bcrypt from "bcrypt"

const getUsersFromDB = async() =>{
    const result = await pool.query(`SELECT * FROM users`)
    return result
}

const createAUserIntoDB = async(data: any) =>{
    const {name, email, password, role} = data
    const bcPassword = await bcrypt.hash(password, 10)
    
    
    const result = await pool.query(`INSERT INTO users(name, email, password, role) VALUES($1, $2,$3,COALESCE($4,'contributor')) RETURNING *`,[name, email, bcPassword, role] )
    delete result.rows[0].password
    return result
}

export const userService = {
    getUsersFromDB,
    createAUserIntoDB
}