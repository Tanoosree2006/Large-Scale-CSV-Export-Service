const request = require("supertest")
const app = require("../server")

describe("Export API", ()=>{

 test("should start export job", async()=>{

  const res = await request(app)
   .post("/exports/csv")

  expect(res.statusCode).toBe(202)

  expect(res.body.exportId).toBeDefined()

 })

})