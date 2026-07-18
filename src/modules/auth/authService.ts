import { pool } from "../../db"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import dotenv from "dotenv"

dotenv.config()

const getUsersFromDB = async () => {
    const result = await pool.query(`SELECT * FROM users`)
    return result
}

const createAUserIntoDB = async (data: any) => {
    const { name, email, password, role } = data
    const bcPassword = await bcrypt.hash(password, 10)


    const result = await pool.query(`INSERT INTO users(name, email, password, role) VALUES($1, $2,$3,COALESCE($4,'contributor')) RETURNING *`, [name, email, bcPassword, role])
    delete result.rows[0].password
    return result
}


const userLogin = async (payLoad: any) => {
    const { email, password } = payLoad
    const result = await pool.query(`SELECT * FROM users where email=$1`, [email])

    const user = result.rows[0]


    const passwordMatch = await bcrypt.compare(password, user.password)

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
    }


    const accessToken = jwt.sign(jwtPayload, process.env.secret as string, {
        expiresIn: "1d",
    });

    delete user.password

    return { accessToken, user }
}

export const authService = {
    userLogin,
    createAUserIntoDB
}