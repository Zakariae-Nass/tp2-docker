const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");

const app = express();
app.use(cors());

const MONGO_URI = process.env.MONGO_URI || "mongodb://mongo:27017";
let col;

async function connect() {
  const client = new MongoClient(MONGO_URI);
  await client.connect();
  col = client.db("capturesdb").collection("stations");
  console.log("✅ Backend connected to MongoDB");
}

app.get("/api/stations", async (req, res) => {
  const stations = await col.find({}).toArray();
  res.json(stations);
});

connect().then(() => {
  app.listen(4000, () => console.log("🚀 API running on port 4000"));
});