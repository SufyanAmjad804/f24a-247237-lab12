
import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:5000/tickets";
const PRICE = 107;

function App() {
  const [sales, setSales] = useState([]);
  const [money, setMoney] = useState(0);
  const [totalTickets, setTotalTickets] = useState(0);
  const [name, setName] = useState("");
  const [tickets, setTickets] = useState(1);
  const [message, setMessage] = useState("");

  async function loadSales() {
    try {
      const response = await fetch(API);
      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setSales(data.sales);
      setMoney(data.money);
      setTotalTickets(data.totalTickets);
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    loadSales();
  }, []);

  async function getSale() {
    if (!name.trim()) {
      setMessage("Enter a customer name.");
      return;
    }

    const response = await fetch(
      `${API}/${encodeURIComponent(name.trim())}`
    );
    const data = await response.json();

    setMessage(
      response.ok
        ? `${data.sale.name}: ${data.sale.tickets} tickets. Line Money: Rs. ${data.lineMoney}`
        : data.message
    );
  }

  async function addSale() {
    const response = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Ali", tickets: 3 })
    });

    const data = await response.json();
    setMessage(data.message);
    await loadSales();
  }

  async function changeSale() {
    if (!name.trim()) {
      setMessage("Enter a customer name.");
      return;
    }

    const response = await fetch(
      `${API}/${encodeURIComponent(name.trim())}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tickets: Number(tickets) })
      }
    );

    const data = await response.json();
    setMessage(data.message);
    await loadSales();
  }

  async function removeSale() {
    if (!name.trim()) {
      setMessage("Enter a customer name.");
      return;
    }

    const response = await fetch(
      `${API}/${encodeURIComponent(name.trim())}`,
      { method: "DELETE" }
    );

    const data = await response.json();
    setMessage(data.message);
    await loadSales();
  }

  return (
    <div className="container">
      <header>
        <h1>THE TICKET WINDOW</h1>
        <p>Roll Number: 247237</p>
        <p>Ticket Price: Rs. 107</p>
      </header>

      <section className="money">
        <h2>Money</h2>
        <h1>Rs. {money}</h1>
        <p>Total Tickets: {totalTickets}</p>
      </section>

      <section className="panel">
        <h2>Sales Book</h2>

        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Tickets</th>
              <th>Line Money</th>
            </tr>
          </thead>

          <tbody>
            {sales.map((sale) => (
              <tr key={sale._id}>
                <td>{sale.name}</td>
                <td>{sale.tickets}</td>
                <td>Rs. {sale.tickets * PRICE}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel">
        <h2>Manage Sales</h2>

        <input
          placeholder="Customer name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="number"
          min="1"
          value={tickets}
          onChange={(e) => setTickets(e.target.value)}
        />

        <div className="buttons">
          <button onClick={getSale}>Get</button>
          <button onClick={addSale}>Add</button>
          <button onClick={changeSale}>Change</button>
          <button onClick={removeSale}>Remove</button>
        </div>

        <p className="message">{message}</p>
      </section>
    </div>
  );
}

export default App;
