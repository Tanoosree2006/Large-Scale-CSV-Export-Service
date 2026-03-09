require('dotenv').config()

const express = require('express')
const cors = require('cors')

const exportRoutes = require('./routes/export.routes')
const errorHandler = require("./middlewares/errorHandler")

const app = express()

app.use(cors())
app.use(express.json())

app.use('/exports', exportRoutes)

app.get('/health', (req,res)=>{
  res.json({status:"ok"})
})

app.use(errorHandler)

// Only start server if NOT running tests
if (require.main === module) {
  const PORT = process.env.API_PORT || 8080
  app.listen(PORT, () => {
    console.log(`Server running on ${PORT}`)
  })
}

module.exports = app