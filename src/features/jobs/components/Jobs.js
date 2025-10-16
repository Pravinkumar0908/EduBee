"use client";

import React, { useState, useEffect } from "react";
import { db } from "@/config/firebase";
import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc, 
  Timestamp,
  query,
  orderBy
} from "firebase/firestore";
import { 
  Briefcase, 
  Building, 
  MapPin, 
  DollarSign, 
  Calendar, 
  Clock, 
  Search, 
  Bookmark, 
  ExternalLink,
  CheckCircle,
  AlertCircle,
  Eye,
  Users,
  GraduationCap,
  Target,
  Award,
  BookOpen,
  ChevronRight,
  TrendingUp,
  X,
  Plus,
  Edit,
  Trash2,
  Lock,
  Unlock,
  Bell,
  Star,
  FileText,
  Info,
  Train,
  Shield,
  Landmark
} from "lucide-react";

const jobCategories = [
  { id: "all", name: "All Jobs", icon: Briefcase, color: "blue" },
  { id: "government", name: "Government", icon: Building, color: "green" },
  { id: "statejobs", name: "State Jobs", icon: Landmark, color: "purple" },
  { id: "railway", name: "Railway", icon: Train, color: "red" },
  { id: "ssc", name: "SSC", icon: BookOpen, color: "indigo" },
  { id: "upsc", name: "UPSC", icon: GraduationCap, color: "pink" },
  { id: "banking", name: "Banking", icon: DollarSign, color: "yellow" },
  { id: "defense", name: "Defense", icon: Shield, color: "orange" },
];

export default function JobPortal() {
  // States
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);
  const [bookmarkedJobs, setBookmarkedJobs] = useState(new Set());
  const [message, setMessage] = useState({ type: "", text: "" });
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingJob, setEditingJob] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    title: "",
    company: "",
    location: "",
    salary: "",
    category: "government",
    deadline: "",
    description: "",
    qualification: "",
    experience: "",
    vacancies: "",
    applyLink: "",
    featured: false,
  });

  // Fetch jobs from Firebase
  useEffect(() => {
    fetchJobs();
    const savedBookmarks = localStorage.getItem("bookmarkedJobs");
    if (savedBookmarks) setBookmarkedJobs(new Set(JSON.parse(savedBookmarks)));
  }, []);

  useEffect(() => {
    localStorage.setItem("bookmarkedJobs", JSON.stringify([...bookmarkedJobs]));
  }, [bookmarkedJobs]);

  useEffect(() => {
    filterJobs();
  }, [jobs, activeCategory, searchQuery]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const q = query(collection(db, "jobs"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      const jobsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setJobs(jobsData);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching jobs:", error);
      showMessage("error", "Failed to load jobs");
      setLoading(false);
    }
  };

  const filterJobs = () => {
    let filtered = [...jobs];

    // Category filtering
    if (activeCategory !== "all") {
      filtered = filtered.filter(job => job.category === activeCategory);
    }

    // Search filtering
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(job =>
        job.title?.toLowerCase().includes(query) ||
        job.company?.toLowerCase().includes(query) ||
        job.location?.toLowerCase().includes(query)
      );
    }

    setFilteredJobs(filtered);
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: "", text: "" }), 3000);
  };

  const handleAdminLogin = () => {
    if (adminPassword === "admin123") {
      setIsAdmin(true);
      setShowAdminModal(false);
      showMessage("success", "Admin mode activated");
    } else {
      showMessage("error", "Incorrect password!");
    }
  };

  const handleBookmark = (jobId) => {
    const newBookmarks = new Set(bookmarkedJobs);
    if (newBookmarks.has(jobId)) {
      newBookmarks.delete(jobId);
      showMessage("info", "Removed from bookmarks");
    } else {
      newBookmarks.add(jobId);
      showMessage("success", "Added to bookmarks");
    }
    setBookmarkedJobs(newBookmarks);
  };

  const handleApplyNow = (applyLink) => {
    if (!applyLink) {
      showMessage("error", "Apply link not available");
      return;
    }
    window.open(applyLink, '_blank', 'noopener,noreferrer');
    showMessage("success", "Redirecting to official website...");
  };

  const getUrgencyInfo = (deadline) => {
    if (!deadline) return { type: "info", message: "Apply Soon", color: "blue" };
    const deadlineDate = new Date(deadline);
    const today = new Date();
    const diffDays = Math.ceil((deadlineDate - today) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return { type: "expired", message: "Expired", color: "gray" };
    if (diffDays <= 3) return { type: "urgent", message: `${diffDays} days left!`, color: "red" };
    if (diffDays <= 7) return { type: "warning", message: `${diffDays} days left`, color: "orange" };
    return { type: "info", message: `${diffDays} days left`, color: "green" };
  };

  const getCategoryCount = (categoryId) => {
    if (categoryId === "all") return jobs.length;
    return jobs.filter(job => job.category === categoryId).length;
  };

  // Admin Functions
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const jobData = {
        ...formData,
        createdAt: editingJob ? editingJob.createdAt : Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      if (editingJob) {
        await updateDoc(doc(db, "jobs", editingJob.id), jobData);
        showMessage("success", "Job updated successfully!");
      } else {
        await addDoc(collection(db, "jobs"), jobData);
        showMessage("success", "Job added successfully!");
      }

      resetForm();
      fetchJobs();
      setShowAddModal(false);
    } catch (error) {
      console.error("Error saving job:", error);
      showMessage("error", "Failed to save job");
    }
  };

  const handleDelete = async (jobId) => {
    if (!confirm("Are you sure you want to delete this job?")) return;
    
    try {
      await deleteDoc(doc(db, "jobs", jobId));
      showMessage("success", "Job deleted successfully!");
      fetchJobs();
      if (selectedJob?.id === jobId) setSelectedJob(null);
    } catch (error) {
      console.error("Error deleting job:", error);
      showMessage("error", "Failed to delete job");
    }
  };

  const handleEdit = (job) => {
    setEditingJob(job);
    setFormData({ ...job });
    setShowAddModal(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setFormData({
      title: "", company: "", location: "", salary: "",
      category: "government", deadline: "", description: "", qualification: "",
      experience: "", vacancies: "", applyLink: "", featured: false,
    });
    setEditingJob(null);
  };

  // Job Card Component
  const JobCard = ({ job }) => {
    const urgency = getUrgencyInfo(job.deadline);
    const isBookmarked = bookmarkedJobs.has(job.id);
    const category = jobCategories.find(c => c.id === job.category) || jobCategories[0];

    return (
      <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 border-2 border-gray-100 overflow-hidden">
        {/* Header */}
        <div className={`relative p-5 ${
          category.color === 'blue' ? 'bg-blue-500' :
          category.color === 'green' ? 'bg-green-500' :
          category.color === 'purple' ? 'bg-purple-500' :
          category.color === 'red' ? 'bg-red-500' :
          category.color === 'indigo' ? 'bg-indigo-500' :
          category.color === 'pink' ? 'bg-pink-500' :
          category.color === 'yellow' ? 'bg-yellow-500' :
          category.color === 'orange' ? 'bg-orange-500' : 'bg-blue-500'
        } border-b-4 ${
          category.color === 'blue' ? 'border-blue-600' :
          category.color === 'green' ? 'border-green-600' :
          category.color === 'purple' ? 'border-purple-600' :
          category.color === 'red' ? 'border-red-600' :
          category.color === 'indigo' ? 'border-indigo-600' :
          category.color === 'pink' ? 'border-pink-600' :
          category.color === 'yellow' ? 'border-yellow-600' :
          category.color === 'orange' ? 'border-orange-600' : 'border-blue-600'
        }`}>
          {job.featured && (
            <div className="absolute top-3 left-3 flex items-center space-x-1 bg-yellow-400 text-yellow-900 px-3 py-1 rounded-lg text-xs font-bold">
              <Star className="w-3 h-3 fill-current" />
              <span>Featured</span>
            </div>
          )}
          
          <div className={`absolute top-3 right-3 bg-white px-3 py-1 rounded-lg text-xs font-bold flex items-center space-x-1 shadow-sm ${
            urgency.color === 'red' ? 'text-red-600' :
            urgency.color === 'orange' ? 'text-orange-600' :
            urgency.color === 'green' ? 'text-green-600' :
            urgency.color === 'gray' ? 'text-gray-600' : 'text-blue-600'
          }`}>
            <Clock className="w-3 h-3" />
            <span>{urgency.message}</span>
          </div>

          <div className="mt-6">
            <h3 className="text-white font-bold text-xl mb-1 line-clamp-2">{job.title}</h3>
            <div className="flex items-center space-x-2 text-white/90">
              <Building className="w-4 h-4" />
              <span className="font-semibold text-sm">{job.company}</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-5">
          {/* Info Grid */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <MapPin className="w-4 h-4 text-gray-400" />
              <span className="truncate">{job.location || "All India"}</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <DollarSign className="w-4 h-4 text-gray-400" />
              <span className="truncate">{job.salary || "Not Disclosed"}</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Users className="w-4 h-4 text-gray-400" />
              <span className="truncate">{job.vacancies || "Multiple"} Posts</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span className="truncate">{job.experience || "Fresher"}</span>
            </div>
          </div>

          {/* Deadline */}
          <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded-lg mb-4">
            <div className="flex items-center space-x-2">
              <Bell className="w-4 h-4 text-red-600" />
              <p className="text-red-700 text-sm font-semibold">
                Deadline: {job.deadline ? new Date(job.deadline).toLocaleDateString('en-IN', { 
                  year: 'numeric', month: 'short', day: 'numeric' 
                }) : "Apply Soon"}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setSelectedJob(job)}
              className="flex-1 flex items-center justify-center space-x-2 bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-3 rounded-lg font-semibold transition-colors"
            >
              <Eye className="w-4 h-4" />
              <span>Details</span>
            </button>
            <button
              onClick={() => handleApplyNow(job.applyLink)}
              className={`flex-1 flex items-center justify-center space-x-2 text-white px-4 py-3 rounded-lg font-semibold transition-colors shadow-md ${
                category.color === 'blue' ? 'bg-blue-500 hover:bg-blue-600' :
                category.color === 'green' ? 'bg-green-500 hover:bg-green-600' :
                category.color === 'purple' ? 'bg-purple-500 hover:bg-purple-600' :
                category.color === 'red' ? 'bg-red-500 hover:bg-red-600' :
                category.color === 'indigo' ? 'bg-indigo-500 hover:bg-indigo-600' :
                category.color === 'pink' ? 'bg-pink-500 hover:bg-pink-600' :
                category.color === 'yellow' ? 'bg-yellow-500 hover:bg-yellow-600' :
                category.color === 'orange' ? 'bg-orange-500 hover:bg-orange-600' : 'bg-blue-500 hover:bg-blue-600'
              }`}
            >
              <ExternalLink className="w-4 h-4" />
              <span>Apply</span>
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleBookmark(job.id);
              }}
              className={`p-3 rounded-lg transition-all ${
                isBookmarked 
                  ? "bg-yellow-100 text-yellow-600" 
                  : "bg-gray-100 text-gray-400 hover:bg-yellow-50 hover:text-yellow-500"
              }`}
            >
              <Bookmark className={`w-5 h-5 ${isBookmarked ? "fill-current" : ""}`} />
            </button>
          </div>

          {/* Admin Controls */}
          {isAdmin && (
            <div className="flex items-center space-x-2 mt-3 pt-3 border-t">
              <button
                onClick={() => handleEdit(job)}
                className="flex-1 flex items-center justify-center space-x-2 bg-blue-50 hover:bg-blue-100 text-blue-600 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                <Edit className="w-4 h-4" />
                <span>Edit</span>
              </button>
              <button
                onClick={() => handleDelete(job.id)}
                className="flex-1 flex items-center justify-center space-x-2 bg-red-50 hover:bg-red-100 text-red-600 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Detail Modal
  const DetailModal = () => {
    if (!selectedJob) return null;
    const category = jobCategories.find(c => c.id === selectedJob.category) || jobCategories[0];

    return (
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
        <div className="bg-white rounded-2xl max-w-4xl w-full my-8 shadow-2xl">
          {/* Header */}
          <div className={`relative p-8 rounded-t-2xl border-b-4 ${
            category.color === 'blue' ? 'bg-blue-500 border-blue-600' :
            category.color === 'green' ? 'bg-green-500 border-green-600' :
            category.color === 'purple' ? 'bg-purple-500 border-purple-600' :
            category.color === 'red' ? 'bg-red-500 border-red-600' :
            category.color === 'indigo' ? 'bg-indigo-500 border-indigo-600' :
            category.color === 'pink' ? 'bg-pink-500 border-pink-600' :
            category.color === 'yellow' ? 'bg-yellow-500 border-yellow-600' :
            category.color === 'orange' ? 'bg-orange-500 border-orange-600' : 'bg-blue-500 border-blue-600'
          }`}>
            <button
              onClick={() => setSelectedJob(null)}
              className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 rounded-lg backdrop-blur-sm transition-colors"
            >
              <X className="w-6 h-6 text-white" />
            </button>
            <div className="text-white">
              <h2 className="text-3xl font-bold mb-3">{selectedJob.title}</h2>
              <div className="flex items-center space-x-2">
                <Building className="w-5 h-5" />
                <span className="text-lg font-semibold">{selectedJob.company}</span>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-8 space-y-6 max-h-[60vh] overflow-y-auto">
            {/* Quick Info */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 p-4 rounded-xl border-l-4 border-blue-500">
                <MapPin className="w-5 h-5 text-blue-600 mb-2" />
                <p className="text-xs text-gray-600 mb-1">Location</p>
                <p className="font-semibold text-gray-900">{selectedJob.location || "All India"}</p>
              </div>
              <div className="bg-green-50 p-4 rounded-xl border-l-4 border-green-500">
                <DollarSign className="w-5 h-5 text-green-600 mb-2" />
                <p className="text-xs text-gray-600 mb-1">Salary</p>
                <p className="font-semibold text-gray-900">{selectedJob.salary || "Not Disclosed"}</p>
              </div>
              <div className="bg-purple-50 p-4 rounded-xl border-l-4 border-purple-500">
                <Users className="w-5 h-5 text-purple-600 mb-2" />
                <p className="text-xs text-gray-600 mb-1">Vacancies</p>
                <p className="font-semibold text-gray-900">{selectedJob.vacancies || "Multiple"}</p>
              </div>
              <div className="bg-orange-50 p-4 rounded-xl border-l-4 border-orange-500">
                <Calendar className="w-5 h-5 text-orange-600 mb-2" />
                <p className="text-xs text-gray-600 mb-1">Experience</p>
                <p className="font-semibold text-gray-900">{selectedJob.experience || "Fresher"}</p>
              </div>
            </div>

            {/* Deadline Alert */}
            <div className="bg-red-50 border-2 border-red-500 p-5 rounded-xl">
              <div className="flex items-center space-x-3">
                <Bell className="w-6 h-6 text-red-600" />
                <div>
                  <p className="font-bold text-red-900 text-sm">Application Deadline</p>
                  <p className="text-red-700 text-lg font-bold">
                    {selectedJob.deadline ? new Date(selectedJob.deadline).toLocaleDateString('en-IN', { 
                      year: 'numeric', month: 'long', day: 'numeric' 
                    }) : "Apply Soon"}
                  </p>
                </div>
              </div>
            </div>

            {/* Description */}
            {selectedJob.description && (
              <div className="bg-gray-50 p-5 rounded-xl">
                <h3 className="text-xl font-bold text-gray-900 mb-3 flex items-center space-x-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <span>Job Description</span>
                </h3>
                <p className="text-gray-700 whitespace-pre-line leading-relaxed">{selectedJob.description}</p>
              </div>
            )}

            {/* Qualification */}
            {selectedJob.qualification && (
              <div className="bg-gray-50 p-5 rounded-xl">
                <h3 className="text-xl font-bold text-gray-900 mb-3 flex items-center space-x-2">
                  <GraduationCap className="w-5 h-5 text-purple-600" />
                  <span>Qualification Required</span>
                </h3>
                <p className="text-gray-700 whitespace-pre-line leading-relaxed">{selectedJob.qualification}</p>
              </div>
            )}

            {/* Apply Button */}
            <div className="pt-6 border-t-2">
              <button
                onClick={() => handleApplyNow(selectedJob.applyLink)}
                className={`w-full flex items-center justify-center space-x-3 text-white px-8 py-4 rounded-xl text-lg font-bold transition-all shadow-lg ${
                  category.color === 'blue' ? 'bg-blue-500 hover:bg-blue-600' :
                  category.color === 'green' ? 'bg-green-500 hover:bg-green-600' :
                  category.color === 'purple' ? 'bg-purple-500 hover:bg-purple-600' :
                  category.color === 'red' ? 'bg-red-500 hover:bg-red-600' :
                  category.color === 'indigo' ? 'bg-indigo-500 hover:bg-indigo-600' :
                  category.color === 'pink' ? 'bg-pink-500 hover:bg-pink-600' :
                  category.color === 'yellow' ? 'bg-yellow-500 hover:bg-yellow-600' :
                  category.color === 'orange' ? 'bg-orange-500 hover:bg-orange-600' : 'bg-blue-500 hover:bg-blue-600'
                }`}
              >
                <ExternalLink className="w-6 h-6" />
                <span>Apply on Official Website</span>
                <ChevronRight className="w-6 h-6" />
              </button>
              <p className="text-center text-sm text-gray-500 mt-3 flex items-center justify-center space-x-1">
                <Info className="w-4 h-4" />
                <span>You will be redirected to the official website</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Admin Modal (Form)
  const AdminFormModal = () => {
    if (!showAddModal) return null;

    return (
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-start justify-center z-50 p-4 overflow-y-auto">
        <div className="bg-white rounded-2xl max-w-3xl w-full my-8 shadow-2xl">
          <div className="sticky top-0 bg-blue-600 p-6 rounded-t-2xl flex items-center justify-between border-b-4 border-blue-700">
            <h2 className="text-2xl font-bold text-white">
              {editingJob ? "Edit Job" : "Add New Job"}
            </h2>
            <button
              onClick={() => {
                setShowAddModal(false);
                resetForm();
              }}
              className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-white" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Job Title *"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              />
              <input
                type="text"
                placeholder="Company/Organization *"
                required
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              />
              <input
                type="text"
                placeholder="Salary"
                value={formData.salary}
                onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <select
                value={formData.category}
                required
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              >
                <option value="">Select Category *</option>
                {jobCategories.filter(c => c.id !== "all").map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Experience"
                value={formData.experience}
                onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              />
              <input
                type="text"
                placeholder="Vacancies"
                value={formData.vacancies}
                onChange={(e) => setFormData({ ...formData, vacancies: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="date"
                placeholder="Deadline"
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              />
              <input
                type="url"
                placeholder="Apply Link (Official Website) *"
                required
                value={formData.applyLink}
                onChange={(e) => setFormData({ ...formData, applyLink: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              />
            </div>

            <textarea
              placeholder="Job Description *"
              required
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />

            <textarea
              placeholder="Qualification Required"
              rows={2}
              value={formData.qualification}
              onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />

            <label className="flex items-center space-x-3 cursor-pointer p-3 bg-gray-50 rounded-lg">
              <input
                type="checkbox"
                checked={formData.featured}
                onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                className="w-5 h-5 rounded"
              />
              <span className="font-medium text-gray-700">Mark as Featured Job</span>
            </label>

            <div className="flex items-center space-x-3 pt-4 border-t-2">
              <button
                type="submit"
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-bold transition-all shadow-lg"
              >
                {editingJob ? "Update Job" : "Add Job"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddModal(false);
                  resetForm();
                }}
                className="px-6 py-3 border-2 border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-gray-50">
      {/* Message Toast */}
      {message.text && (
        <div className={`fixed top-4 right-4 z-50 px-6 py-4 rounded-xl shadow-2xl flex items-center space-x-3 border-2 ${
          message.type === "success" ? "bg-green-50 border-green-500 text-green-700" :
          message.type === "error" ? "bg-red-50 border-red-500 text-red-700" :
          "bg-blue-50 border-blue-500 text-blue-700"
        }`}>
          {message.type === "success" && <CheckCircle className="w-5 h-5" />}
          {message.type === "error" && <AlertCircle className="w-5 h-5" />}
          <span className="font-semibold">{message.text}</span>
          <button onClick={() => setMessage({ type: "", text: "" })}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="sticky top-0 z-40 bg-white border-b-4 border-blue-500 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl sm:text-4xl font-black text-blue-600">
                EduBee India
              </h1>
              <p className="text-gray-600 text-sm font-medium mt-1">Government & Private Jobs Portal</p>
            </div>

            <button
              onClick={() => {
                if (isAdmin) {
                  setIsAdmin(false);
                  showMessage("info", "Admin mode disabled");
                } else {
                  setShowAdminModal(true);
                }
              }}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-semibold border-2 transition-all ${
                isAdmin
                  ? "bg-red-50 border-red-500 text-red-600 hover:bg-red-100"
                  : "bg-blue-50 border-blue-500 text-blue-600 hover:bg-blue-100"
              }`}
            >
              {isAdmin ? <Unlock className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
              <span className="hidden sm:inline">{isAdmin ? "Admin Mode" : "Admin"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Admin Button (when logged in) */}
      {isAdmin && (
        <div className="sticky top-20 z-30 bg-blue-600 border-b-4 border-blue-700 shadow-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
            <button
              onClick={() => setShowAddModal(true)}
              className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-white text-blue-600 hover:bg-gray-50 px-6 py-3 rounded-lg font-bold transition-all shadow-md"
            >
              <Plus className="w-5 h-5" />
              <span>Add New Job</span>
            </button>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Search Bar */}
        <div className="bg-white rounded-xl p-6 shadow-md border-2 border-gray-200">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6" />
            <input
              type="text"
              placeholder="Search jobs by title, company, location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-14 pr-4 py-4 border-2 border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>
        </div>

        {/* Categories */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {jobCategories.map((category) => {
            const Icon = category.icon;
            const count = getCategoryCount(category.id);
            const isActive = activeCategory === category.id;

            return (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`p-4 rounded-xl border-2 transition-all ${
                  isActive
                    ? `${
                      category.color === 'blue' ? 'bg-blue-500 border-blue-600' :
                      category.color === 'green' ? 'bg-green-500 border-green-600' :
                      category.color === 'purple' ? 'bg-purple-500 border-purple-600' :
                      category.color === 'red' ? 'bg-red-500 border-red-600' :
                      category.color === 'indigo' ? 'bg-indigo-500 border-indigo-600' :
                      category.color === 'pink' ? 'bg-pink-500 border-pink-600' :
                      category.color === 'yellow' ? 'bg-yellow-500 border-yellow-600' :
                      category.color === 'orange' ? 'bg-orange-500 border-orange-600' : 'bg-blue-500 border-blue-600'
                    } text-white shadow-lg`
                    : "bg-white border-gray-200 hover:border-blue-400 hover:shadow-md"
                }`}
              >
                <div className="text-center">
                  <div className={`w-12 h-12 mx-auto mb-2 rounded-lg flex items-center justify-center ${
                    isActive ? "bg-white/20" : "bg-gray-100"
                  }`}>
                    <Icon className={`w-6 h-6 ${isActive ? "text-white" : "text-gray-600"}`} />
                  </div>
                  <div className={`font-bold text-xs mb-1 ${isActive ? "text-white" : "text-gray-900"}`}>
                    {category.name}
                  </div>
                  <div className={`text-xs font-semibold ${isActive ? "text-white/80" : "text-gray-500"}`}>
                    {count} Jobs
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Results Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">
            {filteredJobs.length} Jobs Found
          </h2>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <TrendingUp className="w-4 h-4" />
            <span>Latest Updates</span>
          </div>
        </div>

        {/* Jobs Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600"></div>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl shadow-md">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Briefcase className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">No Jobs Found</h3>
            <p className="text-gray-600 mb-6">Try adjusting your search or filters</p>
            <button
              onClick={() => {
                setSearchQuery("");
                setActiveCategory("all");
              }}
              className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold transition-all shadow-lg"
            >
              View All Jobs
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      <DetailModal />
      <AdminFormModal />

      {/* Admin Login Modal */}
      {showAdminModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl border-4 border-blue-500">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Admin Login</h3>
            <input
              type="password"
              placeholder="Enter Admin Password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAdminLogin()}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <div className="flex space-x-3">
              <button
                onClick={handleAdminLogin}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-bold transition-colors"
              >
                Login
              </button>
              <button
                onClick={() => {
                  setShowAdminModal(false);
                  setAdminPassword("");
                }}
                className="px-6 py-3 border-2 border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
            <p className="text-sm text-gray-500 mt-4 text-center">Default password: admin123</p>
          </div>
        </div>
      )}
    </div>
  );
}
