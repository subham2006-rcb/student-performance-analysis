const mongoose = require("mongoose");

const markSchema = new mongoose.Schema(
  {
    rollno: { type: String, required: true, uppercase: true, trim: true, index: true },
    subject: { type: String, required: true, trim: true },
    value: { type: Number, required: true, min: 0, max: 100 },
    updatedBy: { type: String, default: "" }, // facultyId who last updated it
  },
  { timestamps: true }
);

// A student has exactly one mark entry per subject — saving again updates it
markSchema.index({ rollno: 1, subject: 1 }, { unique: true });

module.exports = mongoose.model("Mark", markSchema);
