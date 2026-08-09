const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    rollno: { type: String, required: true, uppercase: true, trim: true, index: true },
    date: { type: String, required: true }, // stored as YYYY-MM-DD
    status: { type: String, enum: ["Present", "Absent"], required: true },
    markedBy: { type: String, default: "" }, // facultyId who marked it
  },
  { timestamps: true }
);

// A student can only have one attendance record per calendar day
attendanceSchema.index({ rollno: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("Attendance", attendanceSchema);
