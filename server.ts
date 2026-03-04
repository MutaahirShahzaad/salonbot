import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";

const db = new Database("salon.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    duration INTEGER NOT NULL -- in minutes
  );

  CREATE TABLE IF NOT EXISTS staff (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    specialty TEXT
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    service_id INTEGER,
    staff_id INTEGER,
    client_name TEXT,
    client_phone TEXT,
    start_time TEXT, -- ISO string
    FOREIGN KEY (service_id) REFERENCES services(id),
    FOREIGN KEY (staff_id) REFERENCES staff(id)
  );
`);

// Seed data if empty
const serviceCount = db.prepare("SELECT COUNT(*) as count FROM services").get() as { count: number };
if (serviceCount.count === 0) {
  const insertService = db.prepare("INSERT INTO services (name, description, price, duration) VALUES (?, ?, ?, ?)");
  insertService.run("Haircut & Style", "Professional cut and styling", 65, 45);
  insertService.run("Color & Highlights", "Full color or highlights", 120, 90);
  insertService.run("Manicure", "Basic nail care and polish", 35, 30);
  insertService.run("Facial", "Deep cleansing facial treatment", 85, 60);

  const insertStaff = db.prepare("INSERT INTO staff (name, specialty) VALUES (?, ?)");
  insertStaff.run("Elena", "Master Stylist");
  insertStaff.run("Marcus", "Color Expert");
  insertStaff.run("Sarah", "Esthetician");
}

async function startServer() {
  const app = express();
  app.use(express.json());
  const PORT = 3000;

  // API Routes
  app.get("/api/services", (req, res) => {
    const services = db.prepare("SELECT * FROM services").all();
    res.json(services);
  });

  app.get("/api/staff", (req, res) => {
    const staff = db.prepare("SELECT * FROM staff").all();
    res.json(staff);
  });

  app.get("/api/bookings", (req, res) => {
    const bookings = db.prepare(`
      SELECT b.*, s.name as service_name, st.name as staff_name 
      FROM bookings b
      JOIN services s ON b.service_id = s.id
      JOIN staff st ON b.staff_id = st.id
      ORDER BY b.start_time DESC
    `).all();
    res.json(bookings);
  });

  app.post("/api/bookings", (req, res) => {
    const { service_id, staff_id, client_name, client_phone, start_time } = req.body;
    
    // Simple availability check (mocked for now, just checking if slot is exactly the same)
    const existing = db.prepare("SELECT * FROM bookings WHERE staff_id = ? AND start_time = ?").get(staff_id, start_time);
    if (existing) {
      return res.status(400).json({ error: "Time slot already booked for this staff member." });
    }

    const result = db.prepare(`
      INSERT INTO bookings (service_id, staff_id, client_name, client_phone, start_time)
      VALUES (?, ?, ?, ?, ?)
    `).run(service_id, staff_id, client_name, client_phone, start_time);
    
    res.json({ id: result.lastInsertRowid });
  });

  app.get("/api/salon-info", (req, res) => {
    res.json({
      name: "Aura Salon & Spa",
      address: "123 Serenity Lane, Wellness District",
      phone: "(555) 123-4567",
      hours: "Mon-Sat: 9am - 8pm, Sun: 10am - 4pm",
      parking: "Free street parking and a dedicated lot behind the building.",
      cancellationPolicy: "Please cancel at least 24 hours in advance to avoid a 50% fee."
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
