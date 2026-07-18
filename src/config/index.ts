import  dotenv  from 'dotenv';

dotenv.config()

export default {
    port: process.env.port,
    dbConnectionString: process.env.dbConnectionString,
    secret: process.env.secret
}
