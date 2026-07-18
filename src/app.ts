
import express from "express"
import { userRoute } from "./modules/user/user.route"
import { authRoute } from "./modules/auth/auth.route"
import { issueRoute } from "./modules/issue/issue.route"
import auth from "./middleware/auth"

const app = express()


app.use(express.json())

app.use("/api/users", userRoute)
app.use("/api/auth/", authRoute)
app.use("/api/issues", issueRoute)

app.get('/', (req, res) => {
  res.send('Hello World!')
})




export default app