const express = require("express");
const Student = require("../models/Student");
const Attendance = require("../models/Attendance");
const Mark = require("../models/Mark");
const { requireRole } = require("../middleware/auth");

const router = express.Router();

// List every registered student's roll number (roster for the picker)
router.get("/students", requireRole("faculty"), async (req, res) => {
  const students = await Student.find({}, "rollno name").sort({ rollno: 1 });
  res.json({ roster: students.map(s => s.rollno) });
});

// Full detail for one student: profile + attendance + marks, in one call
router.get("/students/:rollno", requireRole("faculty"), async (req, res) => {
  const rollno = req.params.rollno.toUpperCase();
  const student = await Student.findOne({ rollno });
  if (!student) return res.status(404).json({ message: "Student not found." });

  const attendanceDocs = await Attendance.find({ rollno }).sort({ date: 1 });
  const markDocs = await Mark.find({ rollno });
  const marks = {};
  markDocs.forEach(m => { marks[m.subject] = m.value; });

  res.json({
    student: student.toPublicJSON(),
    attendance: attendanceDocs.map(a => ({ date: a.date, status: a.status })),
    marks,
  });
});

// Mark (or overwrite) today's — or any given — attendance for a student
router.post("/attendance", requireRole("faculty"), async (req, res) => {
  const { rollno, status, date } = req.body;
  if (!rollno || !["Present", "Absent"].includes(status)) {
    return res.status(400).json({ message: "A valid roll number and status are required." });
  }
  const rollUpper = rollno.trim().toUpperCase();
  const day = date || new Date().toISOString().slice(0, 10);

  const student = await Student.findOne({ rollno: rollUpper });
  if (!student) return res.status(404).json({ message: "Student not found." });

  const record = await Attendance.findOneAndUpdate(
    { rollno: rollUpper, date: day },
    { status, markedBy: req.user.id },
    { new: true, upsert: true }
  );
  res.json({ attendance: { date: record.date, status: record.status } });
});

// Create or update a subject's mark for a student
router.post("/marks", requireRole("faculty"), async (req, res) => {
  const { rollno, subject, value } = req.body;
  const num = Number(value);
  if (!rollno || !subject || Number.isNaN(num) || num < 0 || num > 100) {
    return res.status(400).json({ message: "A valid roll number, subject and mark (0–100) are required." });
  }
  const rollUpper = rollno.trim().toUpperCase();

  const student = await Student.findOne({ rollno: rollUpper });
  if (!student) return res.status(404).json({ message: "Student not found." });

  const record = await Mark.findOneAndUpdate(
    { rollno: rollUpper, subject },
    { value: num, updatedBy: req.user.id },
    { new: true, upsert: true }
  );
  res.json({ mark: { subject: record.subject, value: record.value } });
});

module.exports = router;
