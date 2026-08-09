const mongoose = require("mongoose");

const facultySchema = new mongoose.Schema(
  {
    facultyId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    name: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

facultySchema.methods.toPublicJSON = function () {
  return { facultyId: this.facultyId, name: this.name };
};

module.exports = mongoose.model("Faculty", facultySchema);
