const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// Render provides PORT automatically
const PORT = process.env.PORT || 5000;

// File paths
const USERS_FILE = path.join(__dirname, "users.json");
const APPOINTMENTS_FILE = path.join(__dirname, "appointments.json");

/* ---------- Utility ---------- */
const readFile = (file) => {
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, "[]");
    return [];
  }
  return JSON.parse(fs.readFileSync(file, "utf8"));
};

const writeFile = (file, data) => {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
};

/* ---------- Routes ---------- */

app.get("/", (req, res) => {
  res.send("🚀 Telehealth Backend is running");
});

/* Signup */
app.post("/signup", (req, res) => {
  const users = readFile(USERS_FILE);
  const user = req.body;

  if (users.find(u => u.email === user.email)) {
    return res.json({ status: "exists" });
  }

  users.push(user);
  writeFile(USERS_FILE, users);
  res.json({ status: "saved" });
});

/* Login */
app.post("/login", (req, res) => {
  const users = readFile(USERS_FILE);
  const { email, password, role } = req.body;

  const user = users.find(
    u => u.email === email && u.password === password && u.role === role
  );

  if (!user) return res.json({ status: "invalid" });
  res.json({ status: "success", user });
});

/* Doctors */
app.get("/doctors", (req, res) => {
  const users = readFile(USERS_FILE);
  res.json(users.filter(u => u.role === "doctor"));
});

/* Book appointment */
app.post("/book-appointment", (req, res) => {
  const appointments = readFile(APPOINTMENTS_FILE);

  const newAppointment = {
    id: Date.now(),
    ...req.body,
    status: "Pending"
  };

  appointments.push(newAppointment);
  writeFile(APPOINTMENTS_FILE, appointments);

  res.json({ status: "booked", appointment: newAppointment });
});

/* Doctor appointments */
app.get("/doctor-appointments/:email", (req, res) => {
  const appointments = readFile(APPOINTMENTS_FILE);
  const doctorEmail = req.params.email;

  res.json(appointments.filter(a => a.doctorEmail === doctorEmail));
});

/* Update status */
app.post("/update-appointment-status", (req, res) => {
  const { id, status } = req.body;
  const appointments = readFile(APPOINTMENTS_FILE);

  const index = appointments.findIndex(a => String(a.id) === String(id));
  if (index === -1) {
    return res.status(404).json({ status: "not-found" });
  }

  appointments[index].status = status;
  writeFile(APPOINTMENTS_FILE, appointments);

  res.json({ status: "updated" });
});

/* Start server */
app.listen(PORT, () => {
  console.log(`✅ Backend running on port ${PORT}`);
});
