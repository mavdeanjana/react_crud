import express from "express";
import { 
  addVisitor, 
  getVisitors, 
  getVisitorByNic, 
  updateVisitor,
  getVisitsByNic,
  getTodayVisitors,
  getRecentVisitors,
  getDashboardStats,
  getWeeklyVisitors
} from "../controllers/visitorController.js";

const router = express.Router();

router.post("/add", addVisitor);
router.get("/all", getVisitors);
router.get("/nic/:nic", getVisitorByNic);  // Changed to make it more explicit
router.put("/:id", updateVisitor);
router.get("/history/:nic", getVisitsByNic);  // New endpoint for visit history
router.get("/today", getTodayVisitors);
router.get("/test", (req, res) => {
  res.json({ message: "Visitor routes working!" });
});
router.get("/recent", getRecentVisitors);
router.get("/stats", getDashboardStats);
router.get("/weekly", getWeeklyVisitors);

export default router;