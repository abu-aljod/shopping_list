const request = require("supertest");
const app = require("./app");
let items = require("./fakeDB");

let popsicle = { name: "popsicle", price: 1.45, qty: 1, description: "Cold treat" };

beforeEach(() => {
  items.push({ ...popsicle });
});

afterEach(() => {
  items.length = 0;
});

describe("GET /items", () => {
  test("Gets a list of all shopping items", async () => {
    // Wrap Express app in Supertest so it can simulate an HTTP request in memory without needing app.listen() on a live port
    const res = await request(app).get("/items");

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual([popsicle]);
  });
});

describe("POST /items", () => {
  test("Adds a new item to the shopping list", async () => {
    const newItem = { name: "cheerios", price: 3.40, qty: 2, description: "Cereal" };
    const res = await request(app)
      .post("/items")
      .send(newItem);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ added: newItem });
    expect(items).toHaveLength(2);
  });
});

describe("GET /items/:name", () => {
  test("Gets a single item by name", async () => {
    const res = await request(app).get(`/items/${popsicle.name}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(popsicle);
  });
});

describe("PATCH /items/:name", () => {
  test("Updates an existing item's name and/or price", async () => {
    const res = await request(app)
      .patch(`/items/${popsicle.name}`)
      .send({ name: "new popsicle", price: 2.45 });

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({
      updated: { ...popsicle, name: "new popsicle", price: 2.45 }
    });
  });
});

describe("DELETE /items/:name", () => {
  test("Deletes a specific item from the list", async () => {
    const res = await request(app).delete(`/items/${popsicle.name}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ message: "Deleted" });
    expect(items).toHaveLength(0);
  });
});
