import React, { useState, useEffect } from "react";
import axios from "axios";
import AdminSidebar from "../components/AdminSidebar";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useNavigate } from "react-router-dom";
import { FaCheckCircle } from "react-icons/fa";

const Attendance = () => {
  const [showForm, setShowForm] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [isExistingVisitor, setIsExistingVisitor] = useState(false);
  const [selectedVisitorId, setSelectedVisitorId] = useState(null);
  const [previousVisits, setPreviousVisits] = useState([]);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nic: "",
    name: "",
    address: "",
    reason: "",
    visitedDepartment: "",
    phoneNumber: "",
    checkInTime: "",
  });

  const [visitors, setVisitors] = useState([]);
  const [searchId, setSearchId] = useState("");
  const [searchDate, setSearchDate] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchVisitors();
    fetchDepartments();
  }, []);

  const fetchVisitors = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/visitors/all");
      setVisitors(res.data || []);
    } catch (err) {
      console.error("Failed to fetch visitors:", err);
      setError("Failed to load visitor data");
      setVisitors([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/departments");
      setDepartments(res.data || []);
    } catch (err) {
      console.error("Failed to fetch departments:", err);
      setError("Failed to load department data");
      setDepartments([]);
    }
  };

  const getTodayDate = () => new Date().toISOString().split("T")[0];

  const getTimeNow = () => {
    const now = new Date();
    return now.toTimeString().split(" ")[0].slice(0, 5);
  };

  const handleNicChange = async (e) => {
    const nic = e.target.value;
    setFormData({ ...formData, nic });

    if (nic.length > 5) {
      try {
        const response = await axios.get(`http://localhost:5000/api/visitors/nic/${nic}`);
        if (response.data) {
          const visitor = response.data;
          setFormData({
            nic: visitor.nic || "",
            name: visitor.name || "",
            address: visitor.address || "",
            reason: visitor.reason || "",
            visitedDepartment: visitor.visitedDepartment || "",
            phoneNumber: visitor.phoneNumber || "",
            checkInTime: getTodayDate(),
          });
          setIsExistingVisitor(true);
          
          const visitsResponse = await axios.get(`http://localhost:5000/api/visitors/history/${nic}`);
          if (selectedVisitorId) {
            setPreviousVisits(visitsResponse.data?.filter(v => v._id !== selectedVisitorId) || []);
          } else {
            setPreviousVisits(visitsResponse.data || []);
          }
        } else {
          setIsExistingVisitor(false);
          setPreviousVisits([]);
        }
      } catch (err) {
        setIsExistingVisitor(false);
        setPreviousVisits([]);
      }
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const openFormWithCurrentTime = () => {
    setFormData({
      nic: "",
      name: "",
      address: "",
      reason: "",
      visitedDepartment: "",
      phoneNumber: "",
      checkInTime: getTodayDate(),
    });
    setSelectedVisitorId(null);
    setShowForm(true);
    setIsExistingVisitor(false);
    setError("");
    setPreviousVisits([]);
  };

  const handleCheckOut = async (visitorId) => {
    try {
      const checkOutTime = `${getTodayDate()}T${getTimeNow()}`;
      await axios.put(`http://localhost:5000/api/visitors/${visitorId}`, {
        checkOut: checkOutTime
      });
      
      setVisitors(visitors.map(visitor => 
        visitor._id === visitorId 
          ? { ...visitor, checkOut: checkOutTime } 
          : visitor
      ));
      
      window.dispatchEvent(new Event('visitorAdded'));
    } catch (err) {
      console.error("Error checking out visitor:", err);
      setError(err.response?.data?.message || "Error checking out visitor");
    }
  };

  const validateForm = () => {
    if (!formData.nic) {
      setError("NIC is required");
      return false;
    }
    if (!formData.name) {
      setError("Name is required");
      return false;
    }
    if (!formData.visitedDepartment) {
      setError("Department is required");
      return false;
    }
    if (!formData.checkInTime) {
      setError("Check-in time is required");
      return false;
    }
    setError("");
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setShowConfirmation(true);
    setShowForm(false);
  };

  const handleConfirmSave = async () => {
    const checkIn = `${formData.checkInTime}T${getTimeNow()}`;

    try {
      if (selectedVisitorId) {
        await axios.put(`http://localhost:5000/api/visitors/${selectedVisitorId}`, {
          ...formData,
          checkIn,
        });
      } else {
        await axios.post("http://localhost:5000/api/visitors/add", {
          ...formData,
          checkIn,
        });
      }

      setShowConfirmation(false);
      setFormData({
        nic: "",
        name: "",
        address: "",
        reason: "",
        visitedDepartment: "",
        phoneNumber: "",
        checkInTime: "",
      });
      setSelectedVisitorId(null);
      setIsExistingVisitor(false);
      fetchVisitors();
      
      window.dispatchEvent(new Event('visitorAdded'));
    } catch (err) {
      console.error("Error submitting visitor:", err);
      setError(err.response?.data?.message || "Error submitting visitor");
    }
  };

  const ConfirmationPage = () => (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50 overflow-y-auto py-8">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] flex flex-col">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Confirm Visitor Details</h2>
        
        <div className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
          <h3 className="font-bold text-lg mb-3 text-gray-700">New Visit Details:</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries({
              "NIC/ID": formData.nic,
              "Name": formData.name,
              "Address": formData.address,
              "Reason": formData.reason,
              "Department": formData.visitedDepartment,
              "Phone": formData.phoneNumber,
              "Check-in Date": formData.checkInTime
            }).map(([label, value]) => (
              <div key={label} className="flex">
                <span className="font-semibold text-gray-600 w-32">{label}:</span>
                <span className="text-gray-800">{value || "-"}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto mb-6">
          <h3 className="font-bold text-lg mb-3 text-gray-700">Previous Visits:</h3>
          {previousVisits.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full border border-gray-200">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-3 border-b border-gray-200 text-left text-sm font-semibold text-gray-600">Visit Date</th>
                    <th className="px-4 py-3 border-b border-gray-200 text-left text-sm font-semibold text-gray-600">Department</th>
                    <th className="px-4 py-3 border-b border-gray-200 text-left text-sm font-semibold text-gray-600">Reason</th>
                    <th className="px-4 py-3 border-b border-gray-200 text-left text-sm font-semibold text-gray-600">Check-in</th>
                    <th className="px-4 py-3 border-b border-gray-200 text-left text-sm font-semibold text-gray-600">Check-out</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {previousVisits.map((visit, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                        {visit.checkIn ? new Date(visit.checkIn).toLocaleDateString() : "-"}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{visit.visitedDepartment || "-"}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{visit.reason || "-"}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                        {visit.checkIn ? new Date(visit.checkIn).toLocaleString() : "-"}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                        {visit.checkOut ? new Date(visit.checkOut).toLocaleString() : "Not checked out"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-4 text-gray-500 italic">No previous visit history found for this visitor</div>
          )}
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={() => {
              setShowConfirmation(false);
              setShowForm(true);
            }}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-400"
          >
            Back
          </button>
          <button
            type="button"
            onClick={handleConfirmSave}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );

  const filteredVisitors = visitors.filter((visitor) => {
    // Skip if visitor is not properly defined
    if (!visitor || !visitor.nic) return false;
    
    // Handle search by ID
    const idMatch = searchId 
      ? visitor.nic.toLowerCase().includes(searchId.toLowerCase())
      : true;
    
    // Handle search by date
    const dateMatch = searchDate
      ? visitor.checkIn && new Date(visitor.checkIn).toISOString().slice(0, 10) === searchDate
      : true;
    
    return idMatch && dateMatch;
  });

  return (
    <div className="flex flex-col min-h-screen bg-gray-100">
      <Header />

      <div className="flex flex-1">
        <div className="w-64 bg-[#1a365d] text-white flex-shrink-0 sticky top-0 h-screen overflow-y-auto">
          <AdminSidebar />
        </div>

        <div className="flex-1 overflow-auto">
          <div className="p-6 max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center mb-8">
              <div className="flex-1 text-center mb-4 sm:mb-0">
                <h1 className="text-2xl font-bold text-blue-800">VISITOR CHECK-IN PORTAL</h1>
              </div>
              <button
                onClick={openFormWithCurrentTime}
                className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-2 rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-sm flex items-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                Check-In Visitor
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="flex-1">
                <label htmlFor="searchId" className="sr-only">Search by NIC/ID</label>
                <input
                  id="searchId"
                  type="text"
                  placeholder="Search by NIC / ID"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  value={searchId}
                  onChange={(e) => setSearchId(e.target.value)}
                />
              </div>
              <div className="flex-1">
                <label htmlFor="searchDate" className="sr-only">Search by Date</label>
                <input
                  id="searchDate"
                  type="date"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  value={searchDate}
                  onChange={(e) => setSearchDate(e.target.value)}
                />
              </div>
            </div>

            {loading ? (
              <div className="text-center py-8">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent"></div>
                <p className="mt-2 text-gray-600">Loading visitor data...</p>
              </div>
            ) : error ? (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
                {error}
                <button onClick={() => setError("")} className="absolute top-0 right-0 px-2 py-1">
                  ×
                </button>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">ID</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">NIC/ID</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Name</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Department</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Check In</th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Check Out</th>
                        <th scope="col" className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredVisitors.length > 0 ? (
                        filteredVisitors.map((visitor, index) => (
                          <tr key={visitor._id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{index + 1}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{visitor.nic || "-"}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{visitor.name || "-"}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{visitor.visitedDepartment || "-"}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {visitor.checkIn ? new Date(visitor.checkIn).toLocaleString() : "-"}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {visitor.checkOut ? new Date(visitor.checkOut).toLocaleString() : "-"}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                              {visitor.checkOut ? (
                                <div className="flex items-center justify-center space-x-2 text-green-500">
                                  <FaCheckCircle className="text-xl" />
                                  <span className="text-sm font-medium">Checked Out</span>
                                </div>
                              ) : (
                                <button
                                  onClick={() => handleCheckOut(visitor._id)}
                                  className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-lg shadow-sm text-white bg-blue-400 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                >
                                  Check Out
                                </button>
                              )}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="7" className="px-6 py-4 text-center text-sm text-gray-500">
                            No visitors found matching your criteria
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {showForm && (
              <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50 overflow-y-auto py-8">
                <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md max-h-[90vh] flex flex-col">
                  <h2 className="text-2xl font-bold mb-4 text-center text-gray-800">
                    {selectedVisitorId ? "Edit Visitor" : "Add Visitor"}
                  </h2>
                  {error && (
                    <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md text-center">
                      {error}
                    </div>
                  )}
                  <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
                    <div className="space-y-4 mb-4 pb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">NIC/ID*</label>
                        <input
                          type="text"
                          name="nic"
                          value={formData.nic}
                          onChange={handleNicChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                          required
                          disabled={isExistingVisitor}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Name*</label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Address</label>
                        <input
                          type="text"
                          name="address"
                          value={formData.address}
                          onChange={handleChange}
                          className="w-full border p-2 rounded"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Reason</label>
                        <input
                          type="text"
                          name="reason"
                          value={formData.reason}
                          onChange={handleChange}
                          className="w-full border p-2 rounded"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Department*</label>
                        <select
                          name="visitedDepartment"
                          value={formData.visitedDepartment}
                          onChange={handleChange}
                          className="w-full border p-2 rounded"
                          required
                        >
                          <option value="">Select Department</option>
                          {departments.map((dept) => (
                            <option key={dept._id} value={dept.name}>
                              {dept.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Phone Number*</label>
                        <input
                          type="text"
                          name="phoneNumber"
                          value={formData.phoneNumber}
                          onChange={handleChange}
                          className="w-full border p-2 rounded"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Check-in Date*</label>
                        <input
                          type="date"
                          name="checkInTime"
                          value={formData.checkInTime}
                          onChange={handleChange}
                          className="w-full border p-2 rounded"
                          required
                        />
                      </div>
                    </div>
                    <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                      <button
                        type="button"
                        onClick={() => {
                          setShowForm(false);
                          setSelectedVisitorId(null);
                          setFormData({
                            nic: "",
                            name: "",
                            address: "",
                            reason: "",
                            visitedDepartment: "",
                            phoneNumber: "",
                            checkInTime: "",
                          });
                        }}
                        className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors duration-200"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {selectedVisitorId ? "Update" : "Submit"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {showConfirmation && <ConfirmationPage />}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Attendance;