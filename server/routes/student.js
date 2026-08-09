const express = require("express");
const Student = require("../models/Student");
const Attendance = require("../models/Attendance");
const Mark = require("../models/Mark");
const { requireRole } = require("../middleware/auth");

const router = express.Router();

// A student may only read/edit their own record; a faculty member may read any.
function canAccess(req, rollno) {
  if (req.user.role === "faculty") return true;
  return req.user.role === "student" && req.user.id === rollno;
}

router.get("/:rollno", requireRole(), async (req, res) => {
  const rollno = req.params.rollno.toUpperCase();
  if (!canAccess(req, rollno)) return res.status(403).json({ message: "Not authorized." });
  const student = await Student.findOne({ rollno });
  if (!student) return res.status(404).json({ message: "Student not found." });
  res.json({ student: student.toPublicJSON() });
});

router.put("/:rollno", requireRole("student"), async (req, res) => {
  const rollno = req.params.rollno.toUpperCase();
  if (req.user.id !== rollno) return res.status(403).json({ message: "Not authorized." });
  const { regno = "", address = "" } = req.body;
  const student = await Student.findOneAndUpdate(
    { rollno },
    { regno: regno.trim(), address: address.trim() },
    { new: true }
  );
  if (!student) return res.status(404).json({ message: "Student not found." });
  res.json({ student: student.toPublicJSON() });
});

router.get("/:rollno/attendance", requireRole(), async (req, res) => {
  const rollno = req.params.rollno.toUpperCase();
  if (!canAccess(req, rollno)) return res.status(403).json({ message: "Not authorized." });
  const records = await Attendance.find({ rollno }).sort({ date: 1 });
  res.json({ attendance: records.map(r => ({ date: r.date, status: r.status })) });
});

router.get("/:rollno/marks", requireRole(), async (req, res) => {
  const rollno = req.params.rollno.toUpperCase();
  if (!canAccess(req, rollno)) return res.status(403).json({ message: "Not authorized." });
  const records = await Mark.find({ rollno });
  const marks = {};
  records.forEach(r => { marks[r.subject] = r.value; });
  res.json({ marks });
});

module.exports = router;
