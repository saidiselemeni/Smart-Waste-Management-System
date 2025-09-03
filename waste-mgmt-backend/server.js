const express = require("express");
const { Pool } = require("pg");
require("dotenv").config();
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

// PostgreSQL connection pool
const pool = new Pool({
  user: process.env.PGUSER,
  host: process.env.PGHOST,
  database: process.env.PGDATABASE,
  password: process.env.PGPASSWORD,
  port: process.env.PGPORT,
});

// ======================== USERS ========================
// Get all users
app.get("/api/users", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM users ORDER BY user_id ASC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single user
app.get("/api/users/:id", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM users WHERE user_id=$1", [req.params.id]);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create user
app.post("/api/users", async (req, res) => {
  try {
    const { full_name, email, password_hash, role, phone_number } = req.body;
    const result = await pool.query(
      "INSERT INTO users (full_name, email, password_hash, role, phone_number) VALUES ($1,$2,$3,$4,$5) RETURNING *",
      [full_name, email, password_hash, role, phone_number]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update user
app.put("/api/users/:id", async (req, res) => {
  try {
    const { full_name, email, role, phone_number } = req.body;
    const result = await pool.query(
      "UPDATE users SET full_name=$1, email=$2, role=$3, phone_number=$4 WHERE user_id=$5 RETURNING *",
      [full_name, email, role, phone_number, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete user
app.delete("/api/users/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM users WHERE user_id=$1", [req.params.id]);
    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ======================== BINS ========================
app.get("/api/bins", async (req, res) => {
  try {
    const result = await pool.query("SELECT bin_id, bin_name, ST_AsText(location) as location, waste_type, status, last_emptied FROM bins ORDER BY bin_id ASC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/bins/:id", async (req, res) => {
  try {
    const result = await pool.query("SELECT bin_id, bin_name, ST_AsText(location) as location, waste_type, status, last_emptied FROM bins WHERE bin_id=$1", [req.params.id]);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/bins", async (req, res) => {
  try {
    const { bin_name, latitude, longitude, waste_type, status } = req.body;
    const result = await pool.query(
      "INSERT INTO bins (bin_name, location, waste_type, status) VALUES ($1, ST_SetSRID(ST_MakePoint($2,$3),4326), $4, $5) RETURNING *",
      [bin_name, longitude, latitude, waste_type, status]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/bins/:id", async (req, res) => {
  try {
    const { bin_name, waste_type, status } = req.body;
    const result = await pool.query(
      "UPDATE bins SET bin_name=$1, waste_type=$2, status=$3 WHERE bin_id=$4 RETURNING *",
      [bin_name, waste_type, status, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/bins/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM bins WHERE bin_id=$1", [req.params.id]);
    res.json({ message: "Bin deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ======================== TRUCKS ========================
app.get("/api/trucks", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM trucks ORDER BY truck_id ASC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/trucks", async (req, res) => {
  try {
    const { plate_number, capacity_kg, status } = req.body;
    const result = await pool.query(
      "INSERT INTO trucks (plate_number, capacity_kg, status) VALUES ($1,$2,$3) RETURNING *",
      [plate_number, capacity_kg, status]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ======================== ROUTES ========================
app.get("/api/routes", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM routes ORDER BY route_id ASC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/routes", async (req, res) => {
  try {
    const { truck_id, start_time, end_time, status } = req.body;
    const result = await pool.query(
      "INSERT INTO routes (truck_id, start_time, end_time, status) VALUES ($1,$2,$3,$4) RETURNING *",
      [truck_id, start_time, end_time, status]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ======================== ROUTE STOPS ========================
app.post("/api/route-stops", async (req, res) => {
  try {
    const { route_id, bin_id, stop_order } = req.body;
    const result = await pool.query(
      "INSERT INTO route_stops (route_id, bin_id, stop_order) VALUES ($1,$2,$3) RETURNING *",
      [route_id, bin_id, stop_order]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ======================== ALERTS ========================
app.get("/api/alerts", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM alerts ORDER BY alert_id ASC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/alerts", async (req, res) => {
  try {
    const { bin_id, alert_type, message } = req.body;
    const result = await pool.query(
      "INSERT INTO alerts (bin_id, alert_type, message) VALUES ($1,$2,$3) RETURNING *",
      [bin_id, alert_type, message]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ======================== START SERVER ========================
app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
