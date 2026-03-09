const request = require("supertest")
const app = require("../server")

describe("Download Export", ()=>{

 test("download should fail if export not completed", async()=>{

  const res = await request(app)
   .get("/exports/invalid/download")

  expect(res.statusCode).toBe(404)

 })

})