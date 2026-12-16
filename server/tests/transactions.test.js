require("dotenv").config();
const mongoose = require("mongoose");
const request = require("supertest");
const app = require("../app");
const Transaction = require("../models/Transaction");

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
});

afterAll(async () => {
  await Transaction.deleteMany({});
  await mongoose.disconnect();
});

describe("POST /api/transactions", () => {
  it("creates a valid expense", async () => {
    const res = await request(app).post("/api/transactions").send(validExpense);
    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe("Groceries");
  });

  it("creates a valid income", async () => {
    const res = await request(app).post("/api/transactions").send(validIncome);
    expect(res.statusCode).toBe(201);
    expect(res.body.data.type).toBe("income");
  });

  it("rejects an empty body", async () => {
    const res = await request(app).post("/api/transactions").send({});
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it("rejects a negative amount", async () => {
    const res = await request(app)
      .post("/api/transactions")
      .send({ ...validExpense, amount: -5 });
    expect(res.statusCode).toBe(400);
  });

  it("rejects a zero amount", async () => {
    const res = await request(app)
      .post("/api/transactions")
      .send({ ...validExpense, amount: 0 });
    expect(res.statusCode).toBe(400);
  });

  it("rejects an invalid type", async () => {
    const res = await request(app)
      .post("/api/transactions")
      .send({ ...validExpense, type: "gift" });
    expect(res.statusCode).toBe(400);
  });

  it("rejects an invalid category", async () => {
    const res = await request(app)
      .post("/api/transactions")
      .send({ ...validExpense, category: "Pizza" });
    expect(res.statusCode).toBe(400);
  });

  it("rejects a non-numeric amount with 400, not 500", async () => {
    const res = await request(app)
      .post("/api/transactions")
      .send({ ...validExpense, amount: "abc" });
    expect(res.statusCode).toBe(400);
  });

  it("rejects an invalid date with 400, not 500", async () => {
    const res = await request(app)
      .post("/api/transactions")
      .send({ ...validExpense, date: "not-a-date" });
    expect(res.statusCode).toBe(400);
  });

  it("saves nothing when validation fails", async () => {
    await request(app).post("/api/transactions").send({ ...validExpense, amount: -5 });
    const count = await Transaction.countDocuments();
    expect(count).toBe(0);
  });
});

describe("GET /api/transactions", () => {
  it("returns an empty list when there is no data", async () => {
    const res = await request(app).get("/api/transactions");
    expect(res.statusCode).toBe(200);
    expect(res.body.count).toBe(0);
    expect(res.body.data).toEqual([]);
  });

  it("returns transactions newest date first", async () => {
    await Transaction.create(validIncome); // 2026-12-01
    await Transaction.create(validExpense); // 2026-12-05
    const res = await request(app).get("/api/transactions");
    expect(res.body.count).toBe(2);
    expect(res.body.data[0].title).toBe("Groceries");
  });

  it("filters by type", async () => {
    await Transaction.create(validIncome);
    await Transaction.create(validExpense);
    const res = await request(app).get("/api/transactions?type=income");
    expect(res.body.count).toBe(1);
    expect(res.body.data[0].type).toBe("income");
  });

  it("filters by category", async () => {
    await Transaction.create(validIncome);
    await Transaction.create(validExpense);
    const res = await request(app).get("/api/transactions?category=Food");
    expect(res.body.count).toBe(1);
  });

  it("searches case-insensitively", async () => {
    await Transaction.create(validExpense);
    const res = await request(app).get("/api/transactions?search=GROC");
    expect(res.body.count).toBe(1);
  });

  it("does not crash on special characters in search", async () => {
    await Transaction.create(validExpense);
    const res = await request(app).get("/api/transactions?search=(");
    expect(res.statusCode).toBe(200);
    expect(res.body.count).toBe(0);
  });

  it("includes both end dates in a date range", async () => {
    await Transaction.create(validIncome); // 12-01
    await Transaction.create(validExpense); // 12-05
    const res = await request(app).get(
      "/api/transactions?startDate=2026-12-01&endDate=2026-12-05"
    );
    expect(res.body.count).toBe(2);
  });

  it("rejects start date after end date", async () => {
    const res = await request(app).get(
      "/api/transactions?startDate=2026-12-10&endDate=2026-12-01"
    );
    expect(res.statusCode).toBe(400);
  });

  it("respects the limit parameter", async () => {
    await Transaction.create(validIncome);
    await Transaction.create(validExpense);
    const res = await request(app).get("/api/transactions?limit=1");
    expect(res.body.count).toBe(1);
  });
});

describe("GET, PUT, DELETE /api/transactions/:id", () => {
  it("gets one transaction", async () => {
    const saved = await Transaction.create(validExpense);
    const res = await request(app).get(`/api/transactions/${saved._id}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.title).toBe("Groceries");
  });

  it("returns 400 for a malformed id", async () => {
    const res = await request(app).get("/api/transactions/abc");
    expect(res.statusCode).toBe(400);
  });

  it("returns 404 for an id that does not exist", async () => {
    const res = await request(app).get("/api/transactions/000000000000000000000000");
    expect(res.statusCode).toBe(404);
  });

  it("updates a transaction", async () => {
    const saved = await Transaction.create(validExpense);
    const res = await request(app)
      .put(`/api/transactions/${saved._id}`)
      .send({ ...validExpense, amount: 1500 });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.amount).toBe(1500);
  });

  it("rejects an update with a negative amount", async () => {
    const saved = await Transaction.create(validExpense);
    const res = await request(app)
      .put(`/api/transactions/${saved._id}`)
      .send({ ...validExpense, amount: -5 });
    expect(res.statusCode).toBe(400);
    const unchanged = await Transaction.findById(saved._id);
    expect(unchanged.amount).toBe(1200);
  });

  it("returns 404 when updating a missing transaction", async () => {
    const res = await request(app)
      .put("/api/transactions/000000000000000000000000")
      .send(validExpense);
    expect(res.statusCode).toBe(404);
  });

  it("deletes a transaction", async () => {
    const saved = await Transaction.create(validExpense);
    const res = await request(app).delete(`/api/transactions/${saved._id}`);
    expect(res.statusCode).toBe(200);
    expect(await Transaction.countDocuments()).toBe(0);
  });

  it("returns 404 when deleting a missing transaction", async () => {
    const res = await request(app).delete("/api/transactions/000000000000000000000000");
    expect(res.statusCode).toBe(404);
  });
});

describe("GET /api/dashboard", () => {
  it("returns zeros for an empty database", async () => {
    const res = await request(app).get("/api/dashboard/summary");
    expect(res.statusCode).toBe(200);
    expect(res.body.data.totalIncome).toBe(0);
    expect(res.body.data.totalExpenses).toBe(0);
    expect(res.body.data.balance).toBe(0);
  });

  it("calculates summary totals correctly", async () => {
    await Transaction.create(validIncome); // 50000
    await Transaction.create({ ...validIncome, title: "Freelance", amount: 8000 });
    await Transaction.create(validExpense); // 1200
    await Transaction.create({ ...validExpense, title: "Bill", amount: 2300 });
    const res = await request(app).get("/api/dashboard/summary");
    expect(res.body.data.totalIncome).toBe(58000);
    expect(res.body.data.totalExpenses).toBe(3500);
    expect(res.body.data.balance).toBe(54500);
  });

  it("avoids decimal rounding errors", async () => {
    await Transaction.create({ ...validExpense, amount: 0.1 });
    await Transaction.create({ ...validExpense, title: "Second", amount: 0.2 });
    const res = await request(app).get("/api/dashboard/summary");
    expect(res.body.data.totalExpenses).toBe(0.3);
  });

  it("groups analytics by month and category", async () => {
    await Transaction.create({ ...validIncome, date: "2026-11-01" });
    await Transaction.create(validIncome); // December
    await Transaction.create(validExpense); // Food, December
    const res = await request(app).get("/api/dashboard/analytics");
    expect(res.statusCode).toBe(200);
    expect(res.body.data.monthly).toHaveLength(2);
    expect(res.body.data.monthly[0].month).toBe("2026-11");
    expect(res.body.data.categories).toEqual([{ category: "Food", total: 1200 }]);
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
      .set("Content-Type", "application/json")
      .send('{"title": ');
    expect(res.statusCode).toBe(400);
  });
});