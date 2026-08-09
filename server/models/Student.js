const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    rollno: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    name: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    regno: { type: String, default: "", trim: true },
    address: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

// Never leak the password hash to the client
studentSchema.methods.toPublicJSON = function () {
  return {
    rollno: this.rollno,
    name: this.name,
    regno: this.regno,
    address: this.address,
  };
};

module.exports = mongoose.model("Student", studentSchema);
