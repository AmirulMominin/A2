import app from "./app";
import config from "./config";
import { initDB } from "./db";
const port = config.port

app.listen(port, () => {
  initDB()
  console.log(`Example app listening on port ${port}`)
})