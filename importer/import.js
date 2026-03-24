const fs = require("fs");
const path = require("path");
const { parse } = require("csv-parse");
const { MongoClient } = require("mongodb");

const CSV_PATH = path.join(__dirname, "data", "PeMSD7_M_Station_Info.csv");
const MONGO_URI = process.env.MONGO_URI || "mongodb://mongo:27017";

async function run() {
  const client = new MongoClient(MONGO_URI);
  await client.connect();
  const db = client.db("capturesdb");
  const col = db.collection("stations");

  // Avoid duplicate inserts on re-run
  await col.deleteMany({});

  const records = [];
  fs.createReadStream(CSV_PATH)
    .pipe(parse({ columns: true, skip_empty_lines: true, trim: true }))
    .on("data", (row) => {
      records.push({
        stationId: Number(row.ID),
        freeway:   Number(row.Fwy),
        direction: row.Dir,
        district:  Number(row.District),
        location: {
          type: "Point",
          coordinates: [parseFloat(row.Longitude), parseFloat(row.Latitude)],
        },
      });
    })
    .on("end", async () => {
      await col.insertMany(records);
      console.log(`✅ Inserted ${records.length} stations into MongoDB`);
      await client.close();
    });
}

run().catch(console.error);
//hdb-scan  