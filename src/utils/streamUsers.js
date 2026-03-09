const pool = require("../config/db")
const Cursor = require("pg-cursor")

async function* streamUsers(batchSize = 1000) {

  const client = await pool.connect()

  const query = `
    SELECT id,name,email,signup_date,country_code,subscription_tier,lifetime_value
    FROM users
    ORDER BY id
  `

  const cursor = client.query(new Cursor(query))

  try {

    while (true) {

      const rows = await new Promise((resolve, reject) => {
        cursor.read(batchSize, (err, rows) => {
          if (err) reject(err)
          else resolve(rows)
        })
      })

      if (rows.length === 0) break

      yield rows
    }

  } finally {

    cursor.close(() => {})
    client.release()

  }
}

module.exports = streamUsers