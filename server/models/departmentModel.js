import mongoose from "mongoose";

const departmentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  floor: { type: String, required: true },
  head: { type: String, required: true },
  phone: { type: String, required: true },
});

const Department = mongoose.model("Department", departmentSchema);
export default Department;
