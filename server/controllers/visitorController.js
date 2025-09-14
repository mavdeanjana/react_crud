import Visitor from "../models/visitorModel.js";

export const addVisitor = async (req, res) => {
  try {
    const { nic, name, address, reason, visitedDepartment, phoneNumber, checkIn, checkOut } = req.body;
    
    const newVisitor = new Visitor({ nic, name, address, reason, visitedDepartment, phoneNumber, checkIn, checkOut });
    await newVisitor.save();
    res.status(201).json(newVisitor);
  } catch (err) {
    res.status(500).json({ message: "Error saving visitor", error: err.message });
  }
};

export const getVisitors = async (req, res) => {
  try {
    const visitors = await Visitor.find().sort({ checkIn: -1 });
    res.json(visitors);
  } catch (err) {
    res.status(500).json({ message: "Error fetching visitors", error: err.message });
  }
};

export const getVisitorByNic = async (req, res) => {
  try {
    const visitor = await Visitor.findOne({ nic: req.params.nic });
    if (!visitor) {
      return res.status(404).json({ message: "Visitor not found" });
    }
    res.json(visitor);
  } catch (err) {
    res.status(500).json({ message: "Error fetching visitor", error: err.message });
  }
};

export const updateVisitor = async (req, res) => {
  try {
    const { nic, name, address, reason, visitedDepartment, phoneNumber, checkIn, checkOut } = req.body;
    
    const updatedVisitor = await Visitor.findByIdAndUpdate(
      req.params.id,
      { nic, name, address, reason, visitedDepartment, phoneNumber, checkIn, checkOut },
      { new: true }
    );

    if (!updatedVisitor) {
      return res.status(404).json({ message: "Visitor not found" });
    }

    res.json(updatedVisitor);
  } catch (err) {
    res.status(500).json({ message: "Error updating visitor", error: err.message });
  }
};

export const getVisitsByNic = async (req, res) => {
  try {
    const nic = req.params.nic;
    if (!nic) {
      return res.status(400).json({ message: "NIC parameter is required" });
    }
    const visitors = await Visitor.find({ nic }).sort({ checkIn: -1 });
    res.json(visitors);
  } catch (err) {
    res.status(500).json({ message: "Error fetching visitor history", error: err.message });
  }
};

export const getTodayVisitors = async (req, res) => {
  console.log("➡️ GET /today request received");
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    console.log("⏰ Date range:", today.toISOString(), "to", tomorrow.toISOString());

    const visitors = await Visitor.find({
      checkIn: { $gte: today, $lt: tomorrow }
    }).sort({ checkIn: -1 });

    console.log(`✅ Found ${visitors.length} visitors`);

    // Ensure we always return an array
    res.json(visitors || []);
    
  } catch (err) {
    console.error("❌ Controller error:", err);
    res.status(500).json({ 
      message: "Database error",
      error: err.message 
    });
  }
};

export const getRecentVisitors = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5; // Default to 5 recent visitors
    const visitors = await Visitor.find()
      .sort({ checkIn: -1 }) // Sort by checkIn descending (newest first)
      .limit(limit); // Limit to specified number
    
    res.json(visitors);
  } catch (err) {
    res.status(500).json({ 
      message: "Error fetching recent visitors", 
      error: err.message 
    });
  }
};

// Add this to visitorController.js
export const getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Get today's visitors
    const todayVisitors = await Visitor.find({
      checkIn: { $gte: today, $lt: tomorrow }
    });

    // Calculate active visitors (checked in but not out)
    const activeVisitors = todayVisitors.filter(v => !v.checkOut).length;

    // Get unique departments visited today
    const departments = [...new Set(todayVisitors.map(v => v.visitedDepartment))].length;

    // Enhanced average visit duration calculation
    const durations = todayVisitors
      .filter(v => v.checkOut && v.checkIn) // Ensure both dates exist
      .map(v => {
        try {
          const checkIn = new Date(v.checkIn);
          const checkOut = new Date(v.checkOut);
          return (checkOut - checkIn) / (1000 * 60); // Convert to minutes
        } catch (e) {
          console.error("Invalid date format for visitor:", v._id);
          return 0;
        }
      })
      .filter(duration => !isNaN(duration) && duration > 0); // Filter out invalid durations

    const avgVisitDuration = durations.length 
      ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length)  // Fixed line
      : 0;

    res.json({
      visitorsToday: todayVisitors.length,
      activeVisitors,
      departments,
      avgVisitDuration: Math.round(avgVisitDuration) // Round to whole number
    });
  } catch (err) {
    console.error("Error fetching dashboard stats:", err);
    res.status(500).json({ 
      message: "Error fetching dashboard stats",
      error: err.message 
    });
  }
};

export const getWeeklyVisitors = async (req, res) => {
  try {
    // Calculate date range (last 7 days including today)
    const endDate = new Date();
    endDate.setHours(23, 59, 59, 999);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 6);
    startDate.setHours(0, 0, 0, 0);

    // Get visitors from the last 7 days
    const visitors = await Visitor.find({
      checkIn: { $gte: startDate, $lte: endDate }
    });

    // Group by day of week
    const dayCounts = visitors.reduce((acc, visitor) => {
      const day = new Date(visitor.checkIn).toLocaleDateString('en-US', { weekday: 'short' });
      acc[day] = (acc[day] || 0) + 1;
      return acc;
    }, {});

    // Format data for chart
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeklyData = days.map(day => ({
      day,
      visitors: dayCounts[day] || 0
    }));

    res.json(weeklyData);
  } catch (err) {
    console.error("Error fetching weekly visitors:", err);
    res.status(500).json({ 
      message: "Error fetching weekly visitor data",
      error: err.message 
    });
  }
};