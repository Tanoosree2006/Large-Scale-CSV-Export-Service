require("dotenv").config()

const requiredEnv = [
 "API_PORT",
 "DATABASE_URL",
 "EXPORT_STORAGE_PATH"
]

requiredEnv.forEach((key)=>{
 if(!process.env[key]){
  console.error(`Missing environment variable: ${key}`)
  process.exit(1)
 }
})

module.exports = {
 port: process.env.API_PORT,
 databaseUrl: process.env.DATABASE_URL,
 exportPath: process.env.EXPORT_STORAGE_PATH
}