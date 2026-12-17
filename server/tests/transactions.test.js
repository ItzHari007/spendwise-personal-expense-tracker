require("dotenv").config();
const mongoose = require("mongoose");
const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../app");
const Transaction = require("../models/Transaction");
const User = require("../models/User");

const validExpense = {
  title: "Groceries",
  amount: 1200,
  type: "expense",
  category: "Food",
  date: "2026-12-05",
};

const validIncome = {
  title: "Salary",
  amount: 50000,
  type: "income",
  category: "Salary",
  date: "2026-12-01",
};

let user;
let token;
const auth = () => ({ Authorization: `Bearer ${token}` });

// Helper: create a transaction owned by the test user
const createOwned = (data) => Transaction.create({ ...data, user: user._id });

beforeAll(async () => {
  const uri = process.env.MONGODB_URI_TEST;
  // Safety guard: never run tests against the real database
  if (!uri || !uri.includes("test")) {
    throw new Error("MONGODB_URI_TEST must be set and point to a *test* database");
  }
  await mongoose.connect(uri);
});

beforeEach(async () => {
  await Transaction.deleteMany({});
  await User.deleteMany({});
  user = await User.create({
    name: "Test User",
    email: "test@example.com",
    password: "password123",
  });
  token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
});

afterAll(async () => {
  await Transaction.deleteMany({});
  await User.deleteMany({});
  await mongoose.disconnect();
});

describe("POST /api/transactions", () => {
  it("creates a valid expense", async () => {
    const res = await request(app).post("/api/transactions").set(auth()).send(validExpense);
    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe("Groceries");
  });

  it("creates a valid income", async () => {
    const res = await request(app).post("/api/transactions").set(auth()).send(validIncome);
    expect(res.statusCode).toBe(201);
    expect(res.body.data.type).toBe("income");
  });

  it("rejects an empty body", async () => {
    const res = await request(app).post("/api/transactions").set(auth()).send({});
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it("rejects a negative amount", async () => {
    const res = await request(app)
      .post("/api/transactions")
      .set(auth())
      .send({ ...validExpense, amount: -5 });
    expect(res.statusCode).toBe(400);
  });

  it("rejects a zero amount", async () => {
    const res = await request(app)
      .post("/api/transactions")
      .set(auth())
      .send({ ...validExpense, amount: 0 });
    expect(res.statusCode).toBe(400);
  });

  it("rejects an invalid type", async () => {
    const res = await request(app)
      .post("/api/transactions")
      .set(auth())
      .send({ ...validExpense, type: "gift" });
    expect(res.statusCode).toBe(400);
  });

  it("rejects an invalid category", async () => {
    const res = await request(app)
      .post("/api/transactions")
      .set(auth())
      .send({ ...validExpense, category: "Pizza" });
    expect(res.statusCode).toBe(400);
  });

  it("rejects a non-numeric amount with 400, not 500", async () => {
    const res = await request(app)
      .post("/api/transactions")
      .set(auth())
      .send({ ...validExpense, amount: "abc" });
    expect(res.statusCode).toBe(400);
  });

  it("rejects an invalid date with 400, not 500", async () => {
    const res = await request(app)
      .post("/api/transactions")
      .set(auth())
      .send({ ...validExpense, date: "not-a-date" });
    expect(res.statusCode).toBe(400);
  });

  it("saves nothing when validation fails", async () => {
    await request(app)
      .post("/api/transactions")
      .set(auth())
      .send({ ...validExpense, amount: -5 });
    const count = await Transaction.countDocuments();
    expect(count).toBe(0);
  });

  it("ignores a user field sent by the client", async () => {
    const other = await User.create({
      name: "Other",
      email: "other@example.com",
      password: "password123",
    });
    const res = await request(app)
      .post("/api/transactions")
      .set(auth())
      .send({ ...validExpense, user: other._id });
    expect(res.statusCode).toBe(201);
    expect(String(res.body.data.user)).toBe(String(user._id));
  });
});

describe("GET /api/transactions", () => {
  it("returns an empty list when there is no data", async () => {
    const res = await request(app).get("/api/transactions").set(auth());
    expect(res.statusCode).toBe(200);
    expect(res.body.count).toBe(0);
    expect(res.body.data).toEqual([]);
  });

  it("returns transactions newest date first", async () => {
    await createOwned(validIncome); // 2026-12-01
    await createOwned(validExpense); // 2026-12-05
    const res = await request(app).get("/api/transactions").set(auth());
    expect(res.body.count).toBe(2);
    expect(res.body.data[0].title).toBe("Groceries");
  });

  it("filters by type", async () => {
    await createOwned(validIncome);
    await createOwned(validExpense);
    const res = await request(app).get("/api/transactions?type=income").set(auth());
    expect(res.body.count).toBe(1);
    expect(res.body.data[0].type).toBe("income");
  });

  it("filters by category", async () => {
    await createOwned(validIncome);
    await createOwned(validExpense);
    const res = await request(app).get("/api/transactions?category=Food").set(auth());
    expect(res.body.count).toBe(1);
  });

  it("searches case-insensitively", async () => {
    await createOwned(validExpense);
    const res = await request(app).get("/api/transactions?search=GROC").set(auth());
    expect(res.body.count).toBe(1);
  });

  it("does not crash on special characters in search", async () => {
    await createOwned(validExpense);
    const res = await request(app).get("/api/transactions?search=(").set(auth());
    expect(res.statusCode).toBe(200);
    expect(res.body.count).toBe(0);
  });

  it("includes both end dates in a date range", async () => {
    await createOwned(validIncome); // 12-01
    await createOwned(validExpense); // 12-05
    const res = await request(app)
      .get("/api/transactions?startDate=2026-12-01&endDate=2026-12-05")
      .set(auth());
    expect(res.body.count).toBe(2);
  });

  it("rejects start date after end date", async () => {
    const res = await request(app)
      .get("/api/transactions?startDate=2026-12-10&endDate=2026-12-01")
      .set(auth());
    expect(res.statusCode).toBe(400);
  });

  it("respects the limit parameter", async () => {
    await createOwned(validIncome);
    await createOwned(validExpense);
    const res = await request(app).get("/api/transactions?limit=1").set(auth());
    expect(res.body.count).toBe(1);
  });
});

describe("GET, PUT, DELETE /api/transactions/:id", () => {
  it("gets one transaction", async () => {
    const saved = await createOwned(validExpense);
    const res = await request(app).get(`/api/transactions/${saved._id}`).set(auth());
    expect(res.statusCode).toBe(200);
    expect(res.body.data.title).toBe("Groceries");
  });

  it("returns 400 for a malformed id", async () => {
    const res = await request(app).get("/api/transactions/abc").set(auth());
    expect(res.statusCode).toBe(400);
  });

  it("returns 404 for an id that does not exist", async () => {
    const res = await request(app)
      .get("/api/transactions/000000000000000000000000")
      .set(auth());
    expect(res.statusCode).toBe(404);
  });

  it("updates a transaction", async () => {
    const saved = await createOwned(validExpense);
    const res = await request(app)
      .put(`/api/transactions/${saved._id}`)
      .set(auth())
      .send({ ...validExpense, amount: 1500 });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.amount).toBe(1500);
  });

  it("rejects an update with a negative amount", async () => {
    const saved = await createOwned(validExpense);
    const res = await request(app)
      .put(`/api/transactions/${saved._id}`)
      .set(auth())
      .send({ ...validExpense, amount: -5 });
    expect(res.statusCode).toBe(400);
    const unchanged = await Transaction.findById(saved._id);
    expect(unchanged.amount).toBe(1200);
  });

  it("returns 404 when updating a missing transaction", async () => {
    const res = await request(app)
      .put("/api/transactions/000000000000000000000000")
      .set(auth())
      .send(validExpense);
    expect(res.statusCode).toBe(404);
  });

  it("deletes a transaction", async () => {
    const saved = await createOwned(validExpense);
    const res = await request(app).delete(`/api/transactions/${saved._id}`).set(auth());
    expect(res.statusCode).toBe(200);
    expect(await Transaction.countDocuments()).toBe(0);
  });

  it("returns 404 when deleting a missing transaction", async () => {
    const res = await request(app)
      .delete("/api/transactions/000000000000000000000000")
      .set(auth());
    expect(res.statusCode).toBe(404);
  });
});

describe("GET /api/dashboard", () => {
  it("returns zeros for an empty database", async () => {
    const res = await request(app).get("/api/dashboard/summary").set(auth());
    expect(res.statusCode).toBe(200);
    expect(res.body.data.totalIncome).toBe(0);
    expect(res.body.data.totalExpenses).toBe(0);
    expect(res.body.data.balance).toBe(0);
  });

  it("calculates summary totals correctly", async () => {
    await createOwned(validIncome); // 50000
    await createOwned({ ...validIncome, title: "Freelance", amount: 8000 });
    await createOwned(validExpense); // 1200
    await createOwned({ ...validExpense, title: "Bill", amount: 2300 });
    const res = await request(app).get("/api/dashboard/summary").set(auth());
    expect(res.body.data.totalIncome).toBe(58000);
    expect(res.body.data.totalExpenses).toBe(3500);
    expect(res.body.data.balance).toBe(54500);
  });

  it("avoids decimal rounding errors", async () => {
    await createOwned({ ...validExpense, amount: 0.1 });
    await createOwned({ ...validExpense, title: "Second", amount: 0.2 });
    const res = await request(app).get("/api/dashboard/summary").set(auth());
    expect(res.body.data.totalExpenses).toBe(0.3);
  });

  it("groups analytics by month and category", async () => {
    await createOwned({ ...validIncome, date: "2026-11-01" });
    await createOwned(validIncome); // December
    await createOwned(validExpense); // Food, December
    const res = await request(app).get("/api/dashboard/analytics").set(auth());
    expect(res.statusCode).toBe(200);
    expect(res.body.data.monthly).toHaveLength(2);
    expect(res.body.data.monthly[0].month).toBe("2026-11");
    expect(res.body.data.categories).toEqual([{ category: "Food", total: 1200 }]);
  });

  it("only counts the logged-in user's data", async () => {
    const other = await User.create({
      name: "Other",
      email: "other@example.com",
      password: "password123",
    });
    await Transaction.create({ ...validIncome, user: other._id });
    await createOwned(validExpense);
    const res = await request(app).get("/api/dashboard/summary").set(auth());
    expect(res.body.data.totalIncome).toBe(0);
    expect(res.body.data.totalExpenses).toBe(1200);
  });
});

describe("Authentication", () => {
  it("blocks transactions without a token", async () => {
    const res = await request(app).get("/api/transactions");
    expect(res.statusCode).toBe(401);
  });

  it("blocks the dashboard without a token", async () => {
    const res = await request(app).get("/api/dashboard/summary");
    expect(res.statusCode).toBe(401);
  });

  it("blocks an invalid token", async () => {
    const res = await request(app)
      .get("/api/transactions")
      .set({ Authorization: "Bearer garbage" });
    expect(res.statusCode).toBe(401);
  });

  it("registers a user and never returns the password", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Asha", email: "asha@example.com", password: "password123" });
    expect(res.statusCode).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.password).toBeUndefined();
  });

  it("rejects a duplicate email", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "A", email: "test@example.com", password: "password123" });
    expect(res.statusCode).toBe(409);
  });

  it("rejects a short password", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "B", email: "b@example.com", password: "abc" });
    expect(res.statusCode).toBe(400);
  });

  it("rejects an object email (NoSQL injection attempt)", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "C", email: { $gt: "" }, password: "password123" });
    expect(res.statusCode).toBe(400);
  });

  it("logs in with correct credentials", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "test@example.com", password: "password123" });
    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it("rejects a wrong password", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "test@example.com", password: "wrongpass1" });
    expect(res.statusCode).toBe(401);
  });

  it("returns the current user from /me", async () => {
    const res = await request(app).get("/api/auth/me").set(auth());
    expect(res.statusCode).toBe(200);
    expect(res.body.user.email).toBe("test@example.com");
  });

  it("does not let one user see or delete another user's transactions", async () => {
    const other = await User.create({
      name: "Other",
      email: "other@example.com",
      password: "password123",
    });
    const theirs = await Transaction.create({ ...validExpense, user: other._id });

    const list = await request(app).get("/api/transactions").set(auth());
    expect(list.body.count).toBe(0);

    const one = await request(app).get(`/api/transactions/${theirs._id}`).set(auth());
    expect(one.statusCode).toBe(404);

    const del = await request(app).delete(`/api/transactions/${theirs._id}`).set(auth());
    expect(del.statusCode).toBe(404);
    expect(await Transaction.countDocuments()).toBe(1);
  });
});

describe("Other routes", () => {
  it("health check works", async () => {
    const res = await request(app).get("/api/health");
    expect(res.statusCode).toBe(200);
  });

  it("returns 404 JSON for unknown routes", async () => {
    const res = await request(app).get("/api/unknown");
    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it("returns 400 for invalid JSON", async () => {
    const res = await request(app)
      .post("/api/transactions")
      .set(auth())
      .set("Content-Type", "application/json")
      .send('{"title": ');
    expect(res.statusCode).toBe(400);
  });
});