const fs = require('fs')
const pool = require('../config/db')

exports.startExport = async(job,filters)=>{

 job.status="processing"

 const client = await pool.connect()

 const fileStream = fs.createWriteStream(job.filePath)

 try{

  const query = `SELECT * FROM users`

  const cursor = client.query(query)

  let processed = 0

  for await (const row of cursor){

   if(job.cancelled) break

   const csvLine = Object.values(row).join(",")+"\n"

   fileStream.write(csvLine)

   processed++

   if(processed % 1000 === 0){
    job.progress.processedRows = processed
   }

  }

  job.status="completed"
  job.completedAt=new Date()

 }catch(err){

  job.status="failed"
  job.error=err.message

 }finally{

  fileStream.end()
  client.release()

 }
}