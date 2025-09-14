import Department from "../models/departmentModel.js";

export const addDepartment = async (req, res) => {
  try {
    const { name, floor, head, phone } = req.body;
    const newDepartment = new Department({ name, floor, head, phone });
    await newDepartment.save();
    res.status(201).json(newDepartment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error adding department", error: err });
  }
};

export const getDepartments = async (req, res) => {
  try {
    const departments = await Department.find();
    res.status(200).json(departments);
  } catch (err) {
    res.status(500).json({ message: "Error fetching departments", error: err });
  }
};

// Update department
export const updateDepartment = async (req, res) => {
    try {
      const { id } = req.params;
      const updated = await Department.findByIdAndUpdate(id, req.body, { new: true });
      res.status(200).json(updated);
    } catch (err) {
      res.status(500).json({ message: "Error updating department", error: err });
    }
  };
  
  // Delete department
  export const deleteDepartment = async (req, res) => {
    try {
      const { id } = req.params;
      await Department.findByIdAndDelete(id);
      res.status(200).json({ message: "Department deleted" });
    } catch (err) {
      res.status(500).json({ message: "Error deleting department", error: err });
    }
  };