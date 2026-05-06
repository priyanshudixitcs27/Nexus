const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "root",
  database: "pbl_nexus"
});

db.connect((err) => {
  if (err) console.log("DB Error:", err.message);
  else console.log("MySQL Connected!");
});

// ── FILE UPLOAD SETUP ──
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "_" + file.originalname)
});
const upload = multer({ storage });

app.post("/login", (req, res) => {
  const { email, password } = req.body;
  db.query("SELECT * FROM users WHERE email=? AND password=?", [email, password], (err, result) => {
    if (err) return res.status(500).json({ message: "Error" });
    if (result.length === 0) return res.status(401).json({ message: "Invalid email or password" });
    res.json({ message: "Login successful!", user: result[0] });
  });
});

app.get("/tasks/:studentId", (req, res) => {
  db.query("SELECT * FROM tasks WHERE assigned_to=?", [req.params.studentId], (err, result) => {
    if (err) return res.status(500).json({ message: "Error" });
    res.json({ tasks: result });
  });
});

app.put("/tasks/:taskId", (req, res) => {
  const { status } = req.body;
  db.query("UPDATE tasks SET status=? WHERE id=?", [status, req.params.taskId], (err) => {
    if (err) return res.status(500).json({ message: "Error" });
    res.json({ message: "Status updated!" });
  });
});

// ── SUBMIT WITH FILE UPLOAD ──
app.post("/submit", upload.single("file"), (req, res) => {
  const { task_id, student_id, notes } = req.body;
  const file_name = req.file ? req.file.filename : null;

  if (!req.file) return res.status(400).json({ message: "Please select a file!" });

  db.query("INSERT INTO submissions (task_id, student_id, file_name, notes) VALUES (?,?,?,?)",
    [task_id, student_id, file_name, notes], (err, result) => {
      if (err) return res.status(500).json({ message: "Error" });
      res.json({ message: "Submitted successfully!", id: result.insertId });
    });
});

app.get("/submissions", (req, res) => {
  const query = "SELECT s.id as submission_id, s.file_name, s.notes, s.status, s.submitted_at, u.name as student_name, t.title as task_title FROM submissions s JOIN users u ON s.student_id = u.id JOIN tasks t ON s.task_id = t.id";
  db.query(query, (err, result) => {
    if (err) return res.status(500).json({ message: "Error" });
    res.json({ submissions: result });
  });
});

app.post("/grade", (req, res) => {
  const { submission_id, marks, feedback } = req.body;
  db.query("INSERT INTO grades (submission_id, marks, feedback) VALUES (?,?,?)",
    [submission_id, marks, feedback], (err) => {
      if (err) return res.status(500).json({ message: "Error" });
      db.query("UPDATE submissions SET status='reviewed' WHERE id=?", [submission_id]);
      res.json({ message: "Grade submitted!" });
    });
});

app.get("/grades/:studentId", (req, res) => {
  const query = "SELECT g.marks, g.feedback, g.graded_at, t.title as task_title FROM grades g JOIN submissions s ON g.submission_id = s.id JOIN tasks t ON s.task_id = t.id WHERE s.student_id = ?";
  db.query(query, [req.params.studentId], (err, result) => {
    if (err) return res.status(500).json({ message: "Error" });
    res.json({ grades: result });
  });
});
// ── ADD USER (ADMIN) ──
app.post("/adduser", (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: "Sab fields bharein!" });
  }
  db.query("INSERT INTO users (name, email, password, role) VALUES (?,?,?,?)",
    [name, email, password, role], (err, result) => {
      if (err) return res.status(500).json({ message: "Email already exists!" });
      res.json({ message: "User successfully add ho gaya!" });
    });
});
// ── GET ALL USERS (ADMIN) ──
app.get("/users", (req, res) => {
  db.query("SELECT id, name, email, role FROM users", (err, result) => {
    if (err) return res.status(500).json({ message: "Error" });
    res.json({ users: result });
  });
});
// ── ASSIGN TASK (ADMIN) ──
app.post("/addtask", (req, res) => {
  const { title, description, due_date, assigned_to } = req.body;
  if (!title || !assigned_to) {
    return res.status(400).json({ message: "Title aur Student select karo!" });
  }
  db.query("INSERT INTO tasks (title, description, due_date, status, assigned_to) VALUES (?,?,?,'todo',?)",
    [title, description, due_date, assigned_to], (err, result) => {
      if (err) return res.status(500).json({ message: "Error!" });
      res.json({ message: "Task successfully assign ho gaya!" });
    });
});
// ── ASSIGN TASK (ADMIN) ──
app.post("/addtask", (req, res) => {
  const { title, description, due_date, assigned_to } = req.body;
  if (!title || !assigned_to) {
    return res.status(400).json({ message: "Title aur Student select karo!" });
  }
  db.query("INSERT INTO tasks (title, description, due_date, status, assigned_to) VALUES (?,?,?,'todo',?)",
    [task_id, student_id, file_name, notes], (err, result) => {
      if (err) return res.status(500).json({ message: "Error!" });
      res.json({ message: "Task successfully assign ho gaya!" });
    });
});

// ── GET ALL TASKS (ADMIN) ──
app.get("/alltasks", (req, res) => {
  const query = `
    SELECT t.*, u.name as student_name 
    FROM tasks t 
    JOIN users u ON t.assigned_to = u.id 
    ORDER BY t.id DESC
  `;
  db.query(query, (err, result) => {
    if (err) return res.status(500).json({ message: "Error" });
    res.json({ tasks: result });
  });
});
// ── ASSIGN TASK (ADMIN) ──
app.post("/addtask", (req, res) => {
  const { title, description, due_date, assigned_to } = req.body;
  if (!title || !assigned_to) {
    return res.status(400).json({ message: "Title aur Student select karo!" });
  }
  db.query("INSERT INTO tasks (title, description, due_date, status, assigned_to) VALUES (?,?,?,'todo',?)",
    [task_id, student_id, file_name, notes], (err, result) => {
      if (err) return res.status(500).json({ message: "Error!" });
      res.json({ message: "Task successfully assign ho gaya!" });
    });
});

// ── GET ALL TASKS (ADMIN) ──
app.get("/alltasks", (req, res) => {
  const query = `
    SELECT t.*, u.name as student_name 
    FROM tasks t 
    JOIN users u ON t.assigned_to = u.id 
    ORDER BY t.id DESC
  `;
  db.query(query, (err, result) => {
    if (err) return res.status(500).json({ message: "Error" });
    res.json({ tasks: result });
  });
});

app.listen(3000, () => console.log("Server running at http://localhost:3000"));
