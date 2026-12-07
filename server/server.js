
const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const uri = "mongodb://127.0.0.1:27017";
const client = new MongoClient(uri);

const DATABASE = "ticketwindow";
const COLLECTION = "tickets";
const PRICE = 107;

let ticketsCollection;

async function startServer() {
  try {
    await client.connect();

    const db = client.db(DATABASE);
    ticketsCollection = db.collection(COLLECTION);

    console.log("MongoDB connected successfully");

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server connection error:", error);
  }
}

async function getMoney() {
  const sales = await ticketsCollection.find({}).toArray();
  const totalTickets = sales.reduce(
    (sum, sale) => sum + sale.tickets,
    0
  );

  return {
    totalTickets,
    money: totalTickets * PRICE
  };
}

app.get("/tickets", async (req, res) => {
  try {
    const sales = await ticketsCollection.find({}).toArray();
    const summary = await getMoney();

    res.json({
      roll: 247237,
      price: PRICE,
      sales,
      ...summary
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get("/tickets/:name", async (req, res) => {
  try {
    const sale = await ticketsCollection.findOne({
      name: req.params.name
    });

    if (!sale) {
      return res.status(404).json({
        message: "That name is not at the window."
      });
    }

    res.json({
      sale,
      lineMoney: sale.tickets * PRICE
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post("/tickets", async (req, res) => {
  try {
    const { name, tickets } = req.body;

    if (!name || !Number.isInteger(tickets) || tickets <= 0) {
      return res.status(400).json({
        message: "Enter a valid name and ticket count."
      });
    }

    const existing = await ticketsCollection.findOne({ name });

    if (existing) {
      return res.status(409).json({
        message: "This name is already at the window."
      });
    }

    await ticketsCollection.insertOne({ name, tickets });

    res.json({
      message: "Sale added successfully.",
      ...(await getMoney())
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.put("/tickets/:name", async (req, res) => {
  try {
    const { tickets } = req.body;

    if (!Number.isInteger(tickets) || tickets <= 0) {
      return res.status(400).json({
        message: "Enter a valid ticket count."
      });
    }

    const result = await ticketsCollection.updateOne(
      { name: req.params.name },
      { $set: { tickets } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        message: "That name is not at the window."
      });
    }

    res.json({
      message: "Sale updated successfully.",
      ...(await getMoney())
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.delete("/tickets/:name", async (req, res) => {
  try {
    const result = await ticketsCollection.deleteOne({
      name: req.params.name
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        message: "That name is not at the window."
      });
    }

    res.json({
      message: "Sale removed successfully.",
      ...(await getMoney())
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

startServer();
