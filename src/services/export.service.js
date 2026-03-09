const { v4: uuidv4 } = require("uuid")
const path = require("path")
const fs = require("fs")
const zlib = require("zlib")

const pool = require("../config/db")
const streamUsers = require("../utils/streamUsers")
const { formatRow, formatHeader } = require("../utils/csvFormatter")
const { deleteFile } = require("../utils/fileHelper")

const { createJob, getJob, deleteJob } = require("../models/exportJob.model")

async function createExport(filters = {}) {

 const exportId = uuidv4()

 const exportDir =
  process.env.EXPORT_STORAGE_PATH || path.join(__dirname, "../../exports")

 if (!fs.existsSync(exportDir)) {
  fs.mkdirSync(exportDir, { recursive: true })
 }

 const filePath = path.join(exportDir, `export_${exportId}.csv`)

 const columns = filters.columns ? filters.columns.split(",") : null
 const delimiter = filters.delimiter || ","
 const quoteChar = filters.quoteChar || '"'

 const job = {
  exportId,
  status: "pending",
  columns,
  delimiter,
  quoteChar,
  progress: {
   totalRows: 0,
   processedRows: 0,
   percentage: 0
  },
  filePath,
  createdAt: new Date(),
  completedAt: null,
  cancelled: false
 }

 createJob(job)

 processExport(job)

 return job
}

async function processExport(job) {

 job.status = "processing"

 const writeStream = fs.createWriteStream(job.filePath)

 try {

  const countRes = await pool.query("SELECT COUNT(*) FROM users")
  job.progress.totalRows = parseInt(countRes.rows[0].count)

  const generator = await streamUsers()

  let processed = 0
  let headerWritten = false

  for await (const chunk of generator) {

   if (job.cancelled) break

   for (const row of chunk) {

    const selectedColumns = job.columns || Object.keys(row)

    if (!headerWritten) {
     const header = formatHeader(selectedColumns, job.delimiter)
     writeStream.write(header + "\n")
     headerWritten = true
    }

    const filteredRow = {}

    selectedColumns.forEach(col => {
     filteredRow[col] = row[col]
    })

    const line = formatRow(filteredRow, job.delimiter, job.quoteChar)

    writeStream.write(line + "\n")

    processed++
   }

   job.progress.processedRows = processed
   job.progress.percentage =
    Math.round((processed / job.progress.totalRows) * 100)
  }

  job.status = "completed"
  job.completedAt = new Date()

 } catch (err) {

  job.status = "failed"
  job.error = err.message

 } finally {

  writeStream.end()

 }

}

function getStatus(id) {
 return getJob(id)
}

function cancelExport(id) {

 const job = getJob(id)

 if (!job) return false

 job.cancelled = true

 deleteFile(job.filePath)

 deleteJob(id)

 return true
}

function downloadFile(req, res) {

 const job = getJob(req.params.exportId)

 if (!job || job.status !== "completed") {
  return res.status(404).send()
 }

 const filePath = job.filePath
 const stat = fs.statSync(filePath)

 const acceptEncoding = req.headers["accept-encoding"] || ""

 if (acceptEncoding.includes("gzip")) {

  res.setHeader("Content-Encoding", "gzip")
  res.setHeader("Content-Type", "text/csv")

  const gzip = zlib.createGzip()

  fs.createReadStream(filePath).pipe(gzip).pipe(res)

  return
 }

 const range = req.headers.range

 if (range) {

  const parts = range.replace(/bytes=/, "").split("-")

  const start = parseInt(parts[0], 10)
  const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1

  const chunkSize = end - start + 1

  res.writeHead(206, {
   "Content-Range": `bytes ${start}-${end}/${stat.size}`,
   "Accept-Ranges": "bytes",
   "Content-Length": chunkSize,
   "Content-Type": "text/csv"
  })

  fs.createReadStream(filePath, { start, end }).pipe(res)

 } else {

  res.writeHead(200, {
   "Content-Type": "text/csv",
   "Content-Disposition": `attachment; filename=export_${job.exportId}.csv`,
   "Content-Length": stat.size,
   "Accept-Ranges": "bytes"
  })

  fs.createReadStream(filePath).pipe(res)
 }
}

module.exports = {
 createExport,
 getStatus,
 cancelExport,
 downloadFile
}