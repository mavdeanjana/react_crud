// models/visitorModel.js
import mongoose from "mongoose";

const visitorSchema = new mongoose.Schema({
  nic: { type: String, required: true },
  name: { type: String, required: true },
  address: { type: String, required: true },
  reason: { type: String, required: true },
  visitedDepartment: {type: String,required:true},
  phoneNumber: { type: String, required: true },
  checkIn: { type: Date, required: true },
  checkOut: { type: Date, default: null },

});

const Visitor = mongoose.model("Visitor", visitorSchema);
export default Visitor;
