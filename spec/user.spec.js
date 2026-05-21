const request = require("supertest");
const app = require("..");
const { clearDatabase } = require("../db.connection");

let testAgent = request(app);

describe("user routes", () => {
  afterEach(async () => {
    await clearDatabase();
  });

  it("(Get /api/user) should respond with users=[]", async () => {
    let res = await testAgent.get("/api/user");

    expect(res.status).toEqual(200);
    expect(res.body.data).toHaveSize(0);
  });

  it("(Post /api/user/signup) should respond with users=[]", async () => {
    let newUser = { name: "ALi", email: "ali@example.com", password: "12345" };
    let res = await testAgent.post("/api/user/signup").send(newUser);

    expect(res.status).toEqual(201);
    expect(res.body.data.email).toEqual(newUser.email);
  });

  it("(Post /api/user/signup) with duplicate email: should respond with 'email already exists'", async () => {
    let newUser = { name: "ALi", email: "ali@example.com", password: "12345" };
    await testAgent.post("/api/user/signup").send(newUser);
    
    let res = await testAgent.post("/api/user/signup").send(newUser);

    expect(res.status).toEqual(400);
    expect(res.body.message).toMatch(/email is already exists/i);
  });

  it('(POST /api/user/login) should respond with token', async () => {
    let newUser = { name: "ALi", email: "ali@example.com", password: "12345" };
    await testAgent.post("/api/user/signup").send(newUser);

    let res = await testAgent.post("/api/user/login").send(newUser);

    expect(res.status).toEqual(200);
    expect(res.body.data.split(".")).toHaveSize(3);
  });

  /* -------------------- Completed Lab Tests ------------------- */

  it('(Get /api/user/search) should return user data by name', async () => {
    // 1. Seed a user to look up
    let newUser = { name: "ALi", email: "ali@example.com", password: "12345" };
    await testAgent.post("/api/user/signup").send(newUser);

    // 2. Query by name via express query params (?name=ALi)
    let res = await testAgent.get("/api/user/search").query({ name: "ALi" });

    expect(res.status).toEqual(200);
    expect(res.body.data.name).toEqual("ALi");
    expect(res.body.data.email).toEqual("ali@example.com");
  });

  it('(Delete /api/user) should delete all user data', async () => {
   
    let newUser = { name: "ALi", email: "ali@example.com", password: "12345" };
    await testAgent.post("/api/user/signup").send(newUser);

    
    let res = await testAgent.delete("/api/user");

    expect(res.status).toEqual(200);
    expect(res.body.message).toMatch(/users have been deleted successfully/i);

    let checkRes = await testAgent.get("/api/user");
    expect(checkRes.body.data).toHaveSize(0);
  });

  it('(Get /api/user/:id) should get user data by id', async () => {
    // 1. Seed a user and save the returned MongoDB _id
    let newUser = { name: "ALi", email: "ali@example.com", password: "12345" };
    let signupRes = await testAgent.post("/api/user/signup").send(newUser);
    let userId = signupRes.body.data._id;

    // 2. Fetch the user details using that specific _id parameter
    let res = await testAgent.get(`/api/user/${userId}`);

    expect(res.status).toEqual(200);
    expect(res.body.data._id).toEqual(userId);
    expect(res.body.data.name).toEqual("ALi");
  });
});