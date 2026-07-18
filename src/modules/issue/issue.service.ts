import { pool } from "../../db"

const getAllIssueFromDB = async() =>{
    const result = await pool.query(`SELECT * FROM issues`) 
    return result
}

const createAIssue = async(payLoad : any) =>{
    const {title, description, type, status, reporter_id} = payLoad
    const result = await pool.query(`INSERT INTO issues(title, description, type, status, reporter_id) VALUES($1, $2,$3,COALESCE($4,'open'),$5) RETURNING *`, [title, description, type, status, reporter_id])
    return result
}

const getSingleIssueFromDB = async(iid: number) =>{
    
    const result = await pool.query(`SELECT * FROM issues WHERE id=$1`, [iid])
    const user = await pool.query(`SELECT * FROM users WHERE id=$1`, [result.rows[0].reporter_id])
    const {id, name, role} = user.rows[0]
    const reporter = {id, name, role}
    result.rows[0].reporter = reporter
    return result
}


const updateAnIssue = async(iid: number, payLoad: any, uid: number ) =>{
    const result = await pool.query(`SELECT * FROM issues WHERE id=$1`, [iid])
    const userData = await pool.query(`SELECT * FROM users WHERE id=$1`, [uid])
    const issue= result.rows[0]
    const user = userData.rows[0]
    const {title,description,type} = payLoad
    // delete user.password
    console.log(uid, user.id, issue.reporter_id)
    if(user.role === "contributor" && issue.reporter_id !== uid){
        throw new Error("You are a contributor and this is not your issue. You can not update")
    }

    if(user.role === "contributor" && issue.status !== 'open'){
        throw new Error("You are a contributor and the status is not open. You can not update the info")
    }

    const update = await pool.query(`UPDATE issues SET 
        title=COALESCE($1,title), 
        description=COALESCE($2,description),
        type=COALESCE($3,type)

        WHERE id=$4 RETURNING *`,[title,description,type,iid])  
    
    
    return update
    
    


}


const deleteIssueFromDB = async(id:Number) =>{
    const result = await pool.query(`DELETE FROM issues WHERE id=$1`,[id])
    
    return result
}



export const issueService = {
    getAllIssueFromDB,
    createAIssue,
    getSingleIssueFromDB,
    updateAnIssue,
    deleteIssueFromDB
}