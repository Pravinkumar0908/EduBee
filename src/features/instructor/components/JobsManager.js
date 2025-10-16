"use client";

import React, { useState, useEffect } from "react";
import { db } from "@/config/firebase";
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc, Timestamp, query, orderBy } from "firebase/firestore";
import { 
  Bookmark, 
  Edit, 
  Trash2, 
  Plus, 
  X, 
  Search, 
  Filter,
  Building,
  Briefcase,
  GraduationCap,
  Landmark,
  Train,
  Shield,
  DollarSign,
  MapPin,
  Calendar,
  Clock,
  Users,
  ExternalLink,
  AlertCircle,
  Bell,
  FileText
} from "lucide-react";

const jobCategories = [
  { id: "all", name: "All Jobs", icon: Briefcase, color: "blue", description: "All available jobs" },
  { id: "government", name: "Government Jobs", icon: Building, color: "green", description: "Central & State Govt jobs" },
  { id: "statejobs", name: "State Jobs", icon: Landmark, color: "purple", description: "State-specific vacancies" },
  { id: "railway", name: "Railway Jobs", icon: Train, color: "red", description: "Indian Railways recruitment" },
  { id: "ssc", name: "SSC", icon: GraduationCap, color: "indigo", description: "Staff Selection Commission" },
  { id: "upsc", name: "UPSC", icon: Shield, color: "pink", description: "Civil Services & UPSC exams" },
  { id: "banking", name: "Banking", icon: DollarSign, color: "yellow", description: "Bank & Financial sector" },
  { id: "private", name: "Private Sector", icon: Briefcase, color: "orange", description: "Private company jobs" },
];

const jobTypes = ["Full-time", "Part-time", "Contract", "Internship"];

export default function JobsManager() {
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState({
    title: "",
    company: "",
    logoUrl: "",
    location: "",
    salary: "",
    jobType: "",
    category: "government",
    postedDate: "",
    deadline: "",
    description: "",
    responsibilities: "",
    skills: "",
    growth: "",
    education: "",
    percentage: "",
    ageLimit: "",
    experience: "",
    vacancies: "",
    applyProcess: "",
    applyLink: "",
    selectionProcess: "",
    documents: "",
    examPattern: "",
    faqs: "",
  });
  const [editId, setEditId] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [bookmarks, setBookmarks] = useState(new Set());
  const [showForm, setShowForm] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Fetch jobs from Firestore
  useEffect(() => {
    fetchJobs();
    const savedBookmarks = localStorage.getItem("bookmarks");
    if (savedBookmarks) setBookmarks(new Set(JSON.parse(savedBookmarks)));
  }, []);

  // Save bookmarks to localStorage
  useEffect(() => {
    localStorage.setItem("bookmarks", JSON.stringify([...bookmarks]));
  }, [bookmarks]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (selectedJob) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [selectedJob]);

  const fetchJobs = async () => {
    try {
      const q = query(collection(db, "jobs"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      setJobs(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error("Error fetching jobs:", error);
      setMessage("Error loading jobs!");
    }
  };

  // Add or update job
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editId) {
        await updateDoc(doc(db, "jobs", editId), { 
          ...form,
          updatedAt: Timestamp.now()
        });
        setMessage("Job updated successfully!");
      } else {
        await addDoc(collection(db, "jobs"), { 
          ...form, 
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now()
        });
        setMessage("Job added successfully!");
      }
      resetForm();
      fetchJobs();
      setShowForm(false);
    } catch (err) {
      setMessage("Error: " + err.message);
    }
    setLoading(false);
    setTimeout(() => setMessage(""), 3000);
  };

  const resetForm = () => {
    setForm({
      title: "", company: "", logoUrl: "", location: "", salary: "", jobType: "",
      category: "government", postedDate: "", deadline: "", description: "",
      responsibilities: "", skills: "", growth: "", education: "", percentage: "",
      ageLimit: "", experience: "", vacancies: "", applyProcess: "", applyLink: "",
      selectionProcess: "", documents: "", examPattern: "", faqs: "",
    });
    setEditId(null);
  };

  const handleEdit = job => {
    setEditId(job.id);
    setForm({ ...job });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async id => {
    if (confirm("Are you sure you want to delete this job?")) {
      await deleteDoc(doc(db, "jobs", id));
      setJobs(jobs.filter(j => j.id !== id));
      setMessage("Job deleted successfully!");
      setTimeout(() => setMessage(""), 2000);
    }
  };

  const toggleBookmark = id => {
    const b = new Set(bookmarks);
    b.has(id) ? b.delete(id) : b.add(id);
    setBookmarks(b);
  };

  const handleApplyNow = (applyLink) => {
    if (!applyLink) {
      setMessage("Apply link not available!");
      setTimeout(() => setMessage(""), 2000);
      return;
    }
    window.open(applyLink, '_blank', 'noopener,noreferrer');
  };

  // Filter jobs
  const filteredJobs = jobs.filter(j =>
    (filterCategory === "all" || j.category === filterCategory) &&
    (search === "" || 
     j.title?.toLowerCase().includes(search.toLowerCase()) ||
     j.company?.toLowerCase().includes(search.toLowerCase()) ||
     j.location?.toLowerCase().includes(search.toLowerCase()))
  );

  // Get category count
  const getCategoryCount = (categoryId) => {
    if (categoryId === "all") return jobs.length;
    return jobs.filter(job => job.category === categoryId).length;
  };

  // Deadline check
  const isDeadlineClose = (deadline) => {
    if (!deadline) return false;
    const now = new Date();
    const dead = new Date(deadline);
    const diff = (dead - now) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 3;
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-gray-50">
      <div className="w-full px-3 sm:px-6 py-4 sm:py-6 lg:py-8">
        <div className="max-w-7xl mx-auto">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 space-y-3 sm:space-y-0">
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900">
                Job Portal Manager
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Government, Railway, SSC, UPSC, Banking & Private Jobs
              </p>
            </div>
            
            <button
              onClick={() => {
                setShowForm(!showForm);
                if (editId) resetForm();
              }}
              className="flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg font-semibold transition-all shadow-md"
            >
              {showForm ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
              <span>{showForm ? "Close" : "Add Job"}</span>
            </button>
          </div>

          {/* Alert Messages */}
          {message && (
            <div className="bg-green-100 border border-green-400 text-green-800 px-4 py-3 rounded-lg mb-4 text-sm sm:text-base font-medium flex items-center space-x-2">
              <AlertCircle className="w-5 h-5" />
              <span>{message}</span>
            </div>
          )}

          {/* Category Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8 gap-3 mb-6">
            {jobCategories.map((category) => {
              const Icon = category.icon;
              const count = getCategoryCount(category.id);
              const isActive = filterCategory === category.id;

              return (
                <button
                  key={category.id}
                  onClick={() => setFilterCategory(category.id)}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    isActive
                      ? `bg-${category.color}-500 border-${category.color}-600 text-white shadow-lg`
                      : "bg-white border-gray-200 hover:border-blue-300 hover:shadow-md"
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

          {/* Add/Edit Form */}
          {showForm && (
            <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg p-4 sm:p-6 lg:p-8 mb-6 space-y-4 sm:space-y-5 w-full">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                {editId ? "Edit Job" : "Add New Job"}
              </h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <input
                  type="text" placeholder="Job Title *" required
                  value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="text" placeholder="Company/Organization *" required
                  value={form.company} onChange={e => setForm({ ...form, company: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <input
                  type="url" placeholder="Company Logo URL (optional)"
                  value={form.logoUrl} onChange={e => setForm({ ...form, logoUrl: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="text" placeholder="Location"
                  value={form.location} onChange={e => setForm({ ...form, location: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <input
                  type="text" placeholder="Salary / Stipend"
                  value={form.salary} onChange={e => setForm({ ...form, salary: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <select
                  value={form.jobType} required
                  onChange={e => setForm({ ...form, jobType: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Job Type *</option>
                  {jobTypes.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <select
                  value={form.category} required
                  onChange={e => setForm({ ...form, category: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Category *</option>
                  {jobCategories.filter(c => c.id !== "all").map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <input
                  type="text" placeholder="Vacancies"
                  value={form.vacancies} onChange={e => setForm({ ...form, vacancies: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <input
                  type="date" placeholder="Posted Date"
                  value={form.postedDate}
                  onChange={e => setForm({ ...form, postedDate: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="date" placeholder="Application Deadline"
                  value={form.deadline}
                  onChange={e => setForm({ ...form, deadline: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <textarea rows={3} placeholder="Job Description *" required
                value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500" />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <textarea rows={2} placeholder="Key Responsibilities"
                  value={form.responsibilities} onChange={e => setForm({ ...form, responsibilities: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <textarea rows={2} placeholder="Skills Required"
                  value={form.skills} onChange={e => setForm({ ...form, skills: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <input type="text" placeholder="Educational Qualification" value={form.education}
                  onChange={e => setForm({ ...form, education: e.target.value })}
                  className="border border-gray-300 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <input type="text" placeholder="Experience Required" value={form.experience}
                  onChange={e => setForm({ ...form, experience: e.target.value })}
                  className="border border-gray-300 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <input type="text" placeholder="Minimum % / CGPA" value={form.percentage}
                  onChange={e => setForm({ ...form, percentage: e.target.value })}
                  className="border border-gray-300 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <input type="text" placeholder="Age Limit" value={form.ageLimit}
                  onChange={e => setForm({ ...form, ageLimit: e.target.value })}
                  className="border border-gray-300 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>

              <textarea rows={2} placeholder="How to Apply (Step-by-step)"
                value={form.applyProcess} onChange={e => setForm({ ...form, applyProcess: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500" />

              <input type="url" placeholder="Application Link *" required
                value={form.applyLink} onChange={e => setForm({ ...form, applyLink: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500" />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <textarea rows={2} placeholder="Selection Process"
                  value={form.selectionProcess} onChange={e => setForm({ ...form, selectionProcess: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <textarea rows={2} placeholder="Required Documents"
                  value={form.documents} onChange={e => setForm({ ...form, documents: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>

              <textarea rows={2} placeholder="Exam Pattern / Syllabus (for govt exams)"
                value={form.examPattern} onChange={e => setForm({ ...form, examPattern: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500" />

              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3 pt-2">
                <button
                  disabled={loading}
                  type="submit"
                  className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg transition disabled:opacity-50"
                >
                  {loading ? "Saving..." : (editId ? "Update Job" : "Add Job")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setShowForm(false);
                  }}
                  className="w-full sm:w-auto px-6 py-3 border border-gray-300 rounded-lg text-gray-800 font-semibold hover:bg-gray-100 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Search & Filter Section */}
          <div className="bg-white rounded-xl shadow-sm p-4 mb-6 w-full">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="search"
                placeholder="Search jobs by title, company, or location..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg text-sm sm:text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Jobs Grid */}
          {filteredJobs.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm p-8 text-center w-full">
              <Briefcase className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No jobs found. Add your first job!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 w-full">
              {filteredJobs.map(job => {
                const category = jobCategories.find(c => c.id === job.category);
                
                return (
                  <div key={job.id} className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow p-4 sm:p-5 relative border-2 border-gray-100 w-full">
                    
                    {/* Category Badge */}
                    <div className={`absolute top-3 left-3 px-3 py-1 rounded-lg text-xs font-bold bg-${category?.color}-500 text-white flex items-center space-x-1`}>
                      {category && React.createElement(category.icon, { className: "w-3 h-3" })}
                      <span>{category?.name}</span>
                    </div>

                    {/* Job Header */}
                    <div className="flex items-start space-x-3 sm:space-x-4 mb-4 mt-8">
                      {job.logoUrl ? (
                        <img src={job.logoUrl} alt={job.company} className="w-12 h-12 sm:w-16 sm:h-16 object-contain rounded-lg flex-shrink-0 border" />
                      ) : (
                        <div className="w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center bg-blue-100 rounded-lg font-bold text-sm sm:text-lg text-blue-600 flex-shrink-0">
                          {job.company?.[0] || 'C'}
                        </div>
                      )}
                      
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-1 line-clamp-2 break-words">{job.title}</h3>
                        <p className="text-sm sm:text-base text-gray-600 font-medium break-words">{job.company}</p>
                        <div className="flex items-center space-x-2 mt-1 text-xs sm:text-sm text-gray-500">
                          <MapPin className="w-4 h-4" />
                          <span className="break-words">{job.location || "Location not specified"}</span>
                        </div>
                      </div>

                      <button 
                        onClick={() => toggleBookmark(job.id)} 
                        className="flex-shrink-0"
                        aria-label="Bookmark"
                      >
                        <Bookmark 
                          className={`w-5 h-5 sm:w-6 sm:h-6 transition-colors ${
                            bookmarks.has(job.id) ? "fill-yellow-400 text-yellow-400" : "text-gray-400"
                          }`} 
                        />
                      </button>
                    </div>

                    {/* Job Details */}
                    <div className="space-y-2 mb-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center px-2.5 py-1 bg-green-100 text-green-800 text-xs sm:text-sm font-medium rounded-full">
                          {job.salary || "Salary not disclosed"}
                        </span>
                        <span className="inline-flex items-center px-2.5 py-1 bg-blue-100 text-blue-800 text-xs sm:text-sm font-medium rounded-full">
                          {job.jobType}
                        </span>
                        {job.vacancies && (
                          <span className="inline-flex items-center px-2.5 py-1 bg-purple-100 text-purple-800 text-xs sm:text-sm font-medium rounded-full">
                            <Users className="w-3 h-3 mr-1" />
                            {job.vacancies} Posts
                          </span>
                        )}
                      </div>
                      
                      <div className="text-xs sm:text-sm text-gray-600 space-y-1">
                        <p className="flex items-center space-x-2">
                          <Calendar className="w-4 h-4" />
                          <span>Posted: {job.postedDate || "Recently"}</span>
                        </p>
                        <p className="flex items-center space-x-2">
                          <Clock className="w-4 h-4" />
                          <span className={isDeadlineClose(job.deadline) ? "text-red-600 font-semibold" : ""}>
                            Deadline: {job.deadline || "Not specified"}
                          </span>
                          {isDeadlineClose(job.deadline) && (
                            <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-bold">
                              Closing Soon!
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                      <button 
                        onClick={() => setSelectedJob(job)}
                        className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm sm:text-base font-semibold py-2 sm:py-2.5 px-4 rounded-lg transition flex items-center justify-center space-x-2"
                      >
                        <FileText className="w-4 h-4" />
                        <span>View Details</span>
                      </button>
                      
                      <button 
                        onClick={() => handleApplyNow(job.applyLink)}
                        className={`flex-1 bg-${category?.color}-500 hover:bg-${category?.color}-600 text-white text-sm sm:text-base font-semibold py-2 sm:py-2.5 px-4 rounded-lg transition flex items-center justify-center space-x-2`}
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>Apply Now</span>
                      </button>
                    </div>

                    {/* Edit/Delete Buttons */}
                    <div className="absolute top-3 right-3 flex space-x-2">
                      <button 
                        onClick={() => handleEdit(job)}
                        className="p-1.5 sm:p-2 bg-blue-50 hover:bg-blue-100 rounded-lg text-blue-600 transition"
                        aria-label="Edit"
                      >
                        <Edit className="w-4 h-4 sm:w-5 sm:h-5" />
                      </button>
                      <button 
                        onClick={() => handleDelete(job.id)}
                        className="p-1.5 sm:p-2 bg-red-50 hover:bg-red-100 rounded-lg text-red-600 transition"
                        aria-label="Delete"
                      >
                        <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Job Detail Modal */}
          {selectedJob && (
            <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-3 sm:p-6 overflow-y-auto z-50">
              <div className="bg-white rounded-2xl max-w-4xl w-full my-4 sm:my-8 p-4 sm:p-6 lg:p-8 relative shadow-2xl">
                
                <button 
                  onClick={() => setSelectedJob(null)}
                  className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 hover:bg-gray-100 rounded-lg transition z-10"
                  aria-label="Close"
                >
                  <X className="w-6 h-6 sm:w-7 sm:h-7 text-gray-600" />
                </button>

                {/* Job Header */}
                <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 mb-6 pr-10">
                  {selectedJob.logoUrl ? (
                    <img src={selectedJob.logoUrl} alt={selectedJob.company} className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg object-contain border" />
                  ) : (
                    <div className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center bg-blue-100 text-2xl sm:text-3xl font-bold rounded-lg text-blue-600">
                      {selectedJob.company?.[0] || 'C'}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-1 break-words">{selectedJob.title}</h2>
                    <p className="text-lg sm:text-xl font-semibold text-gray-700 break-words">{selectedJob.company}</p>
                    <div className="flex items-center space-x-2 mt-1 text-indigo-600">
                      <MapPin className="w-4 h-4" />
                      <span className="text-sm sm:text-base break-words">{selectedJob.location}</span>
                    </div>
                  </div>
                </div>

                {/* Job Quick Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6 p-4 bg-gray-50 rounded-xl">
                  <div>
                    <p className="text-xs sm:text-sm text-gray-600 font-medium">Category</p>
                    <p className="text-base sm:text-lg font-semibold text-gray-900">
                      {jobCategories.find(c => c.id === selectedJob.category)?.name}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-gray-600 font-medium">Salary</p>
                    <p className="text-base sm:text-lg font-semibold text-gray-900 break-words">{selectedJob.salary || "Not disclosed"}</p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-gray-600 font-medium">Job Type</p>
                    <p className="text-base sm:text-lg font-semibold text-gray-900">{selectedJob.jobType}</p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-gray-600 font-medium">Vacancies</p>
                    <p className="text-base sm:text-lg font-semibold text-gray-900">{selectedJob.vacancies || "Multiple"}</p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-gray-600 font-medium">Posted Date</p>
                    <p className="text-base sm:text-lg font-semibold text-gray-900">{selectedJob.postedDate || "Recently"}</p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-gray-600 font-medium">Deadline</p>
                    <p className={`text-base sm:text-lg font-semibold ${isDeadlineClose(selectedJob.deadline) ? "text-red-600" : "text-gray-900"}`}>
                      {selectedJob.deadline || "Not specified"}
                    </p>
                  </div>
                </div>

                {/* Job Details Sections */}
                <div className="space-y-4 sm:space-y-6 max-h-96 sm:max-h-[60vh] overflow-y-auto">
                  
                  {selectedJob.description && (
                    <section>
                      <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">Job Description</h3>
                      <p className="text-sm sm:text-base text-gray-700 whitespace-pre-line break-words">{selectedJob.description}</p>
                    </section>
                  )}

                  {selectedJob.responsibilities && (
                    <section>
                      <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">Key Responsibilities</h3>
                      <p className="text-sm sm:text-base text-gray-700 whitespace-pre-line break-words">{selectedJob.responsibilities}</p>
                    </section>
                  )}

                  {selectedJob.skills && (
                    <section>
                      <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">Required Skills</h3>
                      <p className="text-sm sm:text-base text-gray-700 whitespace-pre-line break-words">{selectedJob.skills}</p>
                    </section>
                  )}

                  {(selectedJob.education || selectedJob.percentage || selectedJob.ageLimit || selectedJob.experience) && (
                    <section className="bg-blue-50 p-4 rounded-xl border-l-4 border-blue-500">
                      <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3">Eligibility Criteria</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm sm:text-base">
                        {selectedJob.education && <p className="break-words"><strong>Education:</strong> {selectedJob.education}</p>}
                        {selectedJob.percentage && <p className="break-words"><strong>Minimum %:</strong> {selectedJob.percentage}</p>}
                        {selectedJob.ageLimit && <p className="break-words"><strong>Age Limit:</strong> {selectedJob.ageLimit}</p>}
                        {selectedJob.experience && <p className="break-words"><strong>Experience:</strong> {selectedJob.experience}</p>}
                      </div>
                    </section>
                  )}

                  {selectedJob.applyProcess && (
                    <section>
                      <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">How to Apply</h3>
                      <p className="text-sm sm:text-base text-gray-700 whitespace-pre-line mb-3 break-words">{selectedJob.applyProcess}</p>
                    </section>
                  )}

                  {(selectedJob.selectionProcess || selectedJob.documents || selectedJob.examPattern) && (
                    <section className="border-t pt-4">
                      <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3">Additional Information</h3>
                      <div className="space-y-3 text-sm sm:text-base">
                        {selectedJob.selectionProcess && (
                          <div>
                            <strong className="text-gray-900">Selection Process:</strong>
                            <p className="text-gray-700 mt-1 break-words">{selectedJob.selectionProcess}</p>
                          </div>
                        )}
                        {selectedJob.documents && (
                          <div>
                            <strong className="text-gray-900">Required Documents:</strong>
                            <p className="text-gray-700 mt-1 break-words">{selectedJob.documents}</p>
                          </div>
                        )}
                        {selectedJob.examPattern && (
                          <div>
                            <strong className="text-gray-900">Exam Pattern:</strong>
                            <p className="text-gray-700 mt-1 break-words">{selectedJob.examPattern}</p>
                          </div>
                        )}
                      </div>
                    </section>
                  )}

                  {/* Apply Button */}
                  <div className="bg-green-50 border-2 border-green-500 p-5 rounded-xl">
                    <div className="flex items-center space-x-3 mb-3">
                      <Bell className="w-6 h-6 text-green-600" />
                      <p className="font-bold text-green-900">Ready to Apply?</p>
                    </div>
                    <button
                      onClick={() => handleApplyNow(selectedJob.applyLink)}
                      className="w-full bg-green-600 hover:bg-green-700 text-white font-bold px-6 py-4 rounded-lg transition flex items-center justify-center space-x-2 text-lg"
                    >
                      <ExternalLink className="w-5 h-5" />
                      <span>Apply on Official Website</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
