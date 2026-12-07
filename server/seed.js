
const { MongoClient } = require("mongodb");

const uri = "mongodb://127.0.0.1:27017";

async function seed() {
  const client = new MongoClient(uri);

  try {
    await client.connect();

    const db = client.db("ticketwindow");
    const collection = db.collection("tickets");

    const count = await collection.countDocuments();

    if (count === 0) {
      await collection.insertMany([
        { name: "Raza", tickets: 2 },
        { name: "Noor", tickets: 1 },
        { name: "Bilal", tickets: 4 }
      ]);

      console.log("Morning records inserted successfully.");
    } else {
      console.log("Records already exist. No new records inserted.");
    }
  } catch (error) {
    console.error(error);
  } finally {
    await client.close();
  }
}

seed();
