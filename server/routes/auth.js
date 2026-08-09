const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Student = require("../models/Student");
const Faculty = require("../models/Faculty");

const router = express.Router();

function signToken(id, role) {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

/* ---------------------- STUDENT ---------------------- */

router.post("/student/register", async (req, res) => {
  try {
    const { rollno, name, password } = req.body;
    if (!rollno || !name || !password || password.length < 4) {
      return res.status(400).json({ message: "Roll number, name and a password of at least 4 characters are required." });
    }
    const rollUpper = rollno.trim().toUpperCase();
    const existing = await Student.findOne({ rollno: rollUpper });
    if (existing) {
      return res.status(409).json({ message: "A student with this roll number is already registered." });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const student = await Student.create({ rollno: rollUpper, name: name.trim(), passwordHash });
    return res.status(201).json({ student: student.toPublicJSON() });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Registration failed. Please try again." });
  }
});

router.post("/student/login", async (req, res) => {
  try {
    const { rollno, password } = req.body;
    const rollUpper = (rollno || "").trim().toUpperCase();
    const student = await Student.findOne({ rollno: rollUpper });
    if (!student) return res.status(401).json({ message: "Roll number or password is incorrect." });

    const match = await bcrypt.compare(password || "", student.passwordHash);
    if (!match) return res.status(401).json({ message: "Roll number or password is incorrect." });

    const token = signToken(student.rollno, "student");
    return res.json({ token, student: student.toPublicJSON() });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Login failed. Please try again." });
  }
});

/* ---------------------- FACULTY ---------------------- */

router.post("/faculty/register", async (req, res) => {
  try {
    const { facultyId, name, password } = req.body;
    if (!facultyId || !name || !password || password.length < 4) {
      return res.status(400).json({ message: "Faculty ID, name and a password of at least 4 characters are required." });
    }
    const idUpper = facultyId.trim().toUpperCase();
    const existing = await Faculty.findOne({ facultyId: idUpper });
    if (existing) {
      return res.status(409).json({ message: "A faculty account with this ID already exists." });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const faculty = await Faculty.create({ facultyId: idUpper, name: name.trim(), passwordHash });
    return res.status(201).json({ faculty: faculty.toPublicJSON() });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Registration failed. Please try again." });
  }
});

router.post("/faculty/login", async (req, res) => {
  try {
    const { facultyId, password } = req.body;
    const idUpper = (facultyId || "").trim().toUpperCase();
    const faculty = await Faculty.findOne({ facultyId: idUpper });
    if (!faculty) return res.status(401).json({ message: "Faculty ID or password is incorrect." });

    const match = await bcrypt.compare(password || "", faculty.passwordHash);
    if (!match) return res.status(401).json({ message: "Faculty ID or password is incorrect." });

    const token = signToken(faculty.facultyId, "faculty");
    return res.json({ token, faculty: faculty.toPublicJSON() });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Login failed. Please try again." });
  }
});

module.exports = router;
