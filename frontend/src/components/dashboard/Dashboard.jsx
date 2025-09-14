import React, { useEffect, useState } from "react";
import axios from "axios";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import AdminSidebar from '../../components/AdminSidebar';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const Dashboard = () => {
  // State management
  const [stats, setStats] = useState({
    visitorsToday: 0,
    departments: 0,
    activeVisitors: 0
  });
  const [recentVisitors, setRecentVisitors] = useState([]);
  const [todayVisitors, setTodayVisitors] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]);
  const [loading, setLoading] = useState({
    stats: true,
    today: true,
    recent: true,
    weekly: true
  });
  const [error, setError] = useState({
    stats: null,
    today: null,
    recent: null,
    weekly: null
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 10;

  // Fetch data
  useEffect(() => {
    fetchStats();
    fetchRecentVisitors();
    fetchTodayVisitors();
    fetchWeeklyVisitors();
  }, []);

  const fetchStats = async () => {
    setLoading(prev => ({...prev, stats: true}));
    setError(prev => ({...prev, stats: null}));
    try {
      const res = await axios.get("http://localhost:5000/api/visitors/stats");
      console.log("Stats response:", res.data);
      
      setStats({
        visitorsToday: res.data.visitorsToday,
        departments: res.data.departments,
        activeVisitors: res.data.activeVisitors
      });
    } catch (err) {
      console.error("Error fetching stats:", err);
      setError(prev => ({...prev, stats: err.message}));
      
      // Fallback: Calculate from todayVisitors if available
      if (todayVisitors.length > 0) {
        setStats(prev => ({
          ...prev,
          visitorsToday: todayVisitors.length,
          activeVisitors: todayVisitors.filter(v => !v.checkOut).length
        }));
      }
    } finally {
      setLoading(prev => ({...prev, stats: false}));
    }
  };

  // Add auto-refresh
  useEffect(() => {
    const interval = setInterval(() => {
      fetchStats();
      fetchTodayVisitors();
      fetchWeeklyVisitors();
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const fetchRecentVisitors = async () => {
    setLoading(prev => ({...prev, recent: true}));
    setError(prev => ({...prev, recent: null}));
    try {
      const res = await axios.get("http://localhost:5000/api/visitors/recent", {
        params: { limit: 10 }
      });
      setRecentVisitors(res.data);
    } catch (err) {
      setError(prev => ({...prev, recent: err.message}));
    } finally {
      setLoading(prev => ({...prev, recent: false}));
    }
  };

  const fetchTodayVisitors = async () => {
    setLoading(prev => ({...prev, today: true}));
    setError(prev => ({...prev, today: null}));
    try {
      const res = await axios.get("http://localhost:5000/api/visitors/today");
      setTodayVisitors(res.data);
    } catch (err) {
      setError(prev => ({...prev, today: err.message}));
    } finally {
      setLoading(prev => ({...prev, today: false}));
    }
  };

  const fetchWeeklyVisitors = async () => {
    setLoading(prev => ({...prev, weekly: true}));
    setError(prev => ({...prev, weekly: null}));
    try {
      const res = await axios.get("http://localhost:5000/api/visitors/weekly");
      setWeeklyData(res.data);
    } catch (err) {
      setError(prev => ({...prev, weekly: err.message}));
    } finally {
      setLoading(prev => ({...prev, weekly: false}));
    }
  };

  const exportToPDF = () => {
  try {
    if (!todayVisitors.length) {
      alert("No visitors to export!");
      return;
    }

    const doc = new jsPDF({
      orientation: "landscape",
    });

    // Get page width for positioning
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 14; // Standard margin
    
    // Add centered title
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    const title = "Today's Visitors Report";
    const titleWidth = doc.getStringUnitWidth(title) * doc.internal.getFontSize() / doc.internal.scaleFactor;
    doc.text(title, (pageWidth - titleWidth) / 2, 15);
    
    // Add generated time in top right corner
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    const timeText = `Generated: ${new Date().toLocaleTimeString()}`;
    const dateText = `Date: ${new Date().toLocaleDateString()}`;
    
    // Right-align the time and date
    const timeWidth = doc.getStringUnitWidth(timeText) * doc.internal.getFontSize() / doc.internal.scaleFactor;
    doc.text(timeText, pageWidth - timeWidth - margin, 15);
    doc.text(dateText, pageWidth - timeWidth - margin, 20);
    
    // Add stats below the title (centered)
    const statsText = `Total Visitors: ${stats.visitorsToday} | Active Visitors: ${stats.activeVisitors}`;
    const statsWidth = doc.getStringUnitWidth(statsText) * doc.internal.getFontSize() / doc.internal.scaleFactor;
    doc.text(statsText, (pageWidth - statsWidth) / 2, 28);

    // Prepare table data
    const tableData = todayVisitors.map((visitor) => [
      visitor.name || "N/A",
      visitor.nic || "N/A",
      visitor.visitedDepartment || "N/A",
      visitor.checkIn ? new Date(visitor.checkIn).toLocaleString() : "N/A",
      visitor.checkOut ? new Date(visitor.checkOut).toLocaleString() : "Active",
      visitor.checkOut ? 'Completed' : 'Active',
    ]);

    // Use autoTable plugin
    autoTable(doc, {
      head: [["Name", "NIC", "Department", "Check-In", "Check-Out", "Status"]],
      body: tableData,
      startY: 35,
      styles: {
        fontSize: 8,
        cellPadding: 2,
        overflow: "linebreak",
      },
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
        fontStyle: "bold",
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245],
      },
    });

    // Save PDF
    doc.save(`visitors-report-${new Date().toISOString().split("T")[0]}.pdf`);
  } catch (error) {
    console.error("PDF Generation Error:", error);
    alert("Failed to generate PDF. Check console for details.");
  }
};

  // Filter and pagination
  const filteredVisitors = todayVisitors.filter(visitor => {
    const matchesSearch = visitor.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         visitor.nic.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = departmentFilter ? visitor.visitedDepartment === departmentFilter : true;
    return matchesSearch && matchesDept;
  });

  const paginatedVisitors = filteredVisitors.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage
  );

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Header />

      <div className="flex flex-1">
        <div className="w-64 bg-[#1a365d] text-white flex-shrink-0 sticky top-0 h-screen overflow-y-auto">
          <AdminSidebar />
        </div>

        <div className="flex-1 overflow-auto">
          <div className="p-6">
            {/* Stats Cards - Updated Design */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {/* Total Visitors Today */}
              <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl shadow-lg p-6 text-white">
                <div className="flex flex-col items-center justify-center h-full">
                  <h2 className="text-lg font-medium mb-2 text-center">
                    Total Visitors Today
                  </h2>
                  {error.stats ? (
                    <p className="text-red-300 text-sm">Error loading data</p>
                  ) : loading.stats ? (
                    <div className="animate-pulse h-10 w-16 bg-blue-500 rounded-lg"></div>
                  ) : (
                    <>
                      <p className="text-4xl font-bold">
                        {stats.visitorsToday}
                      </p>
                      <p className="text-xs text-blue-100 mt-2">
                        Updated: {new Date().toLocaleTimeString()}
                      </p>
                    </>
                  )}
                </div>
              </div>

              {/* Active Visitors */}
              <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-xl shadow-lg p-6 text-white">
                <div className="flex flex-col items-center justify-center h-full">
                  <h2 className="text-lg font-medium mb-2 text-center">
                    Active Visitors
                  </h2>
                  {error.stats ? (
                    <p className="text-red-300 text-sm">Error loading data</p>
                  ) : loading.stats ? (
                    <div className="animate-pulse h-10 w-16 bg-emerald-500 rounded-lg"></div>
                  ) : (
                    <>
                      <p className="text-4xl font-bold">
                        {stats.activeVisitors}
                      </p>
                      <p className="text-xs text-emerald-100 mt-2">
                        {stats.activeVisitors > 0 ? 'Currently in building' : 'No active visitors'}
                      </p>
                    </>
                  )}
                </div>
              </div>
              
              {/* Departments */}
              <div className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-xl shadow-lg p-6 text-white">
                <div className="flex flex-col items-center justify-center h-full">
                  <h2 className="text-lg font-medium mb-2 text-center">
                    Visited Departments
                  </h2>
                  {loading.stats ? (
                    <div className="animate-pulse h-10 w-16 bg-purple-500 rounded-lg"></div>
                  ) : (
                    <p className="text-4xl font-bold">
                      {stats.departments}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Weekly Visitors Chart - Slightly refined */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100 text-center">
              <h2 className="text-2xl font-semibold mb-4 text-blue-900">Weekly Visitors Trend</h2>
              <div className="h-72">
                {error.weekly ? (
                  <div className="flex items-center justify-center h-full">
                    <p className="text-red-500">Error loading weekly data</p>
                  </div>
                ) : loading.weekly ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyData}>
                      <XAxis 
                        dataKey="day" 
                        tick={{ fill: '#6b7280' }}
                      />
                      <YAxis 
                        tick={{ fill: '#6b7280' }}
                      />
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: '#1e40af',
                          borderColor: '#1e40af',
                          borderRadius: '0.5rem',
                          color: 'white'
                        }}
                      />
                      <Bar 
                        dataKey="visitors" 
                        fill="#3b82f6" 
                        radius={[4, 4, 0, 0]}
                        animationDuration={1500}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Today's Visitors Table - Enhanced */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
                <h2 className="text-xl font-semibold text-blue-900">Today's Visitors</h2>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button 
                    onClick={exportToPDF}
                    className="px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:from-red-700 hover:to-red-800 transition-all shadow-sm flex items-center justify-center gap-2"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                    Export PDF
                  </button>
                  <button 
                    onClick={fetchTodayVisitors}
                    className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-sm flex items-center justify-center gap-2"
                    disabled={loading.today}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                    </svg>
                    {loading.today ? 'Refreshing...' : 'Refresh'}
                  </button>
                </div>
              </div>

              <div className="mb-6 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    placeholder="Search by name or NIC..."
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <select 
                  className="block w-full sm:w-64 px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500"
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                >
                  <option value="">All Departments</option>
                  {Array.from(new Set(todayVisitors.map(v => v.visitedDepartment))).map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>

              <div className="overflow-x-auto rounded-lg border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">#</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">NIC</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check-In</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check-Out</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {loading.today ? (
                      <tr>
                        <td colSpan="7" className="px-6 py-8 text-center">
                          <div className="flex justify-center">
                            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
                          </div>
                        </td>
                      </tr>
                    ) : paginatedVisitors.length > 0 ? (
                      paginatedVisitors.map((visitor, index) => (
                        <tr key={visitor._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {currentPage * itemsPerPage + index + 1}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {visitor.name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {visitor.nic}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {visitor.visitedDepartment}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {new Date(visitor.checkIn).toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {visitor.checkOut ? new Date(visitor.checkOut).toLocaleString() : "-"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              visitor.checkOut 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-amber-100 text-amber-800'
                            }`}>
                              {visitor.checkOut ? 'Completed' : 'Active'}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                          {filteredVisitors.length === 0 
                            ? "No visitors match your search criteria" 
                            : "No visitors today yet"}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination - Enhanced */}
              {filteredVisitors.length > itemsPerPage && (
                <div className="flex flex-col sm:flex-row items-center justify-between mt-6 px-4 py-3 bg-gray-50 rounded-b-lg border-t border-gray-200">
                  <div className="text-sm text-gray-700 mb-4 sm:mb-0">
                    Showing <span className="font-medium">{currentPage * itemsPerPage + 1}</span> to{' '}
                    <span className="font-medium">
                      {Math.min((currentPage + 1) * itemsPerPage, filteredVisitors.length)}
                    </span> of{' '}
                    <span className="font-medium">{filteredVisitors.length}</span> visitors
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setCurrentPage(p => Math.max(p - 1, 0))}
                      disabled={currentPage === 0}
                      className={`px-4 py-2 rounded-md ${currentPage === 0 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'}`}
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => setCurrentPage(p => 
                        (p + 1) * itemsPerPage < filteredVisitors.length ? p + 1 : p
                      )}
                      disabled={(currentPage + 1) * itemsPerPage >= filteredVisitors.length}
                      className={`px-4 py-2 rounded-md ${(currentPage + 1) * itemsPerPage >= filteredVisitors.length ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'}`}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Recent Visitors Table - Enhanced */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
                <h2 className="text-xl font-semibold text-blue-900">Recent Visitors</h2>
                <button 
                  onClick={fetchRecentVisitors}
                  className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-sm flex items-center justify-center gap-2 mt-4 sm:mt-0"
                  disabled={loading.recent}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                  </svg>
                  {loading.recent ? 'Refreshing...' : 'Refresh'}
                </button>
              </div>

              <div className="overflow-x-auto rounded-lg border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">NIC</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check-In</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {loading.recent ? (
                      <tr>
                        <td colSpan="5" className="px-6 py-8 text-center">
                          <div className="flex justify-center">
                            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
                          </div>
                        </td>
                      </tr>
                    ) : recentVisitors.length > 0 ? (
                      recentVisitors.map((visitor) => (
                        <tr key={visitor._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {visitor.name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {visitor.nic}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {visitor.visitedDepartment}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {visitor.checkIn ? formatTime(visitor.checkIn) : 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              visitor.checkOut 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-amber-100 text-amber-800'
                            }`}>
                              {visitor.checkOut ? 'Completed' : 'Active'}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                          No recent visitors found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Dashboard;