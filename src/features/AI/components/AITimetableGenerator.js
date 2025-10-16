"use client";
import React, { useState, useEffect } from "react";
import {
  Calendar,
  Clock,
  Plus,
  Trash2,
  Edit2,
  Save,
  Download,
  BookOpen,
  Brain,
  Target,
  Coffee,
  Moon,
  Sun,
  AlertCircle,
  Check,
  X
} from "lucide-react";

export default function AITimetableGenerator() {
  const [subjects, setSubjects] = useState([]);
  const [currentSubject, setCurrentSubject] = useState({
    name: "",
    startTime: "",
    endTime: "",
    days: [],
    color: "#667eea"
  });
  const [timetable, setTimetable] = useState({});
  const [editingId, setEditingId] = useState(null);

  const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const timeSlots = [
    "06:00", "07:00", "08:00", "09:00", "10:00", "11:00", "12:00",
    "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00"
  ];

  const colorOptions = [
    "#667eea", "#f56565", "#48bb78", "#ed8936", "#9f7aea",
    "#38b2ac", "#ed64a6", "#ecc94b", "#4299e1"
  ];

  // Load saved timetable from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('student_timetable');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setSubjects(data.subjects || []);
        setTimetable(data.timetable || {});
      } catch (e) {
        console.error('Failed to load timetable:', e);
      }
    }
  }, []);

  // Save timetable to localStorage
  useEffect(() => {
    if (subjects.length > 0) {
      localStorage.setItem('student_timetable', JSON.stringify({ subjects, timetable }));
    }
  }, [subjects, timetable]);

  const handleAddSubject = () => {
    if (!currentSubject.name || !currentSubject.startTime || !currentSubject.endTime || currentSubject.days.length === 0) {
      alert("कृपया सभी फील्ड भरें / Please fill all fields");
      return;
    }

    const newSubject = {
      id: editingId || Date.now(),
      ...currentSubject
    };

    if (editingId) {
      setSubjects(subjects.map(s => s.id === editingId ? newSubject : s));
      setEditingId(null);
    } else {
      setSubjects([...subjects, newSubject]);
    }

    // Update timetable
    updateTimetable(newSubject);

    // Reset form
    setCurrentSubject({
      name: "",
      startTime: "",
      endTime: "",
      days: [],
      color: "#667eea"
    });
  };

  const updateTimetable = (subject) => {
    const newTimetable = { ...timetable };
    subject.days.forEach(day => {
      if (!newTimetable[day]) newTimetable[day] = [];
      
      // Remove old entry if editing
      if (editingId) {
        newTimetable[day] = newTimetable[day].filter(s => s.id !== editingId);
      }
      
      newTimetable[day].push({
        id: subject.id,
        name: subject.name,
        startTime: subject.startTime,
        endTime: subject.endTime,
        color: subject.color
      });
      
      // Sort by start time
      newTimetable[day].sort((a, b) => a.startTime.localeCompare(b.startTime));
    });
    setTimetable(newTimetable);
  };

  const handleDeleteSubject = (id) => {
    if (confirm("क्या आप इस विषय को हटाना चाहते हैं?")) {
      setSubjects(subjects.filter(s => s.id !== id));
      
      // Remove from timetable
      const newTimetable = { ...timetable };
      Object.keys(newTimetable).forEach(day => {
        newTimetable[day] = newTimetable[day].filter(s => s.id !== id);
      });
      setTimetable(newTimetable);
    }
  };

  const handleEditSubject = (subject) => {
    setCurrentSubject(subject);
    setEditingId(subject.id);
  };

  const handleDayToggle = (day) => {
    setCurrentSubject(prev => ({
      ...prev,
      days: prev.days.includes(day)
        ? prev.days.filter(d => d !== day)
        : [...prev.days, day]
    }));
  };

  const downloadTimetable = () => {
    const dataStr = JSON.stringify({ subjects, timetable }, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = `timetable_${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const getTimeIcon = (time) => {
    const hour = parseInt(time.split(':')[0]);
    if (hour >= 6 && hour < 12) return <Sun className="w-4 h-4 text-yellow-500" />;
    if (hour >= 12 && hour < 18) return <Coffee className="w-4 h-4 text-orange-500" />;
    return <Moon className="w-4 h-4 text-indigo-500" />;
  };

  return (
    <div className="w-full max-w-8xl mx-auto p-0 mb-16 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 rounded-3xl p-4 lg:p-8 shadow-2xl">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16  flex items-center justify-center ">
            <Calendar className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-4xl font-bold text-white">
              Study Timetable
            </h1>
            <p className=" text-white/90">Create Your Schedule</p>
          </div>
        </div>

      </div>

      {/* Add Subject Form */}
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center space-x-2">
          <Plus className="w-6 h-6 text-purple-500" />
          <span>{editingId ? "Edit Subject" : "Add New Subject"}</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
            Subject Name
            </label>
            <input
              type="text"
              value={currentSubject.name}
              onChange={(e) => setCurrentSubject({ ...currentSubject, name: e.target.value })}
              placeholder="जैसे: Mathematics, Physics..."
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                समय शुरू / Start Time
              </label>
              <input
                type="time"
                value={currentSubject.startTime}
                onChange={(e) => setCurrentSubject({ ...currentSubject, startTime: e.target.value })}
                className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                समय समाप्त / End Time
              </label>
              <input
                type="time"
                value={currentSubject.endTime}
                onChange={(e) => setCurrentSubject({ ...currentSubject, endTime: e.target.value })}
                className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 outline-none"
              />
            </div>
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            रंग चुनें / Choose Color
          </label>
          <div className="flex flex-wrap gap-2">
            {colorOptions.map((color) => (
              <button
                key={color}
                onClick={() => setCurrentSubject({ ...currentSubject, color })}
                className={`w-10 h-10 rounded-full border-4 transition-all ${
                  currentSubject.color === color ? 'border-gray-800 scale-110' : 'border-gray-200'
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            दिन चुनें / Select Days
          </label>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
            {daysOfWeek.map((day) => (
              <button
                key={day}
                onClick={() => handleDayToggle(day)}
                className={`p-3 rounded-xl font-medium transition-all ${
                  currentSubject.days.includes(day)
                    ? 'bg-purple-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {day.substring(0, 3)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleAddSubject}
            className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white p-4 rounded-xl font-medium transition-all flex items-center justify-center space-x-2"
          >
            <Save className="w-5 h-5" />
            <span>{editingId ? "Update" : "Add"}</span>
          </button>

          {editingId && (
            <button
              onClick={() => {
                setEditingId(null);
                setCurrentSubject({
                  name: "",
                  startTime: "",
                  endTime: "",
                  days: [],
                  color: "#667eea"
                });
              }}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 p-4 rounded-xl font-medium transition-all flex items-center justify-center space-x-2"
            >
              <X className="w-5 h-5" />
              <span>रद्द करें / Cancel</span>
            </button>
          )}
        </div>
      </div>

      {/* Subject List */}
      {subjects.length > 0 && (
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center space-x-2">
              <BookOpen className="w-6 h-6 text-purple-500" />
              <span>मेरे विषय / My Subjects ({subjects.length})</span>
            </h2>
            <button
              onClick={downloadTimetable}
              className="flex items-center space-x-2 bg-blue-50 hover:bg-blue-100 text-blue-600 px-4 py-2 rounded-xl font-medium transition-all"
            >
              <Download className="w-4 h-4" />
              <span>डाउनलोड / Download</span>
            </button>
          </div>

          <div className="space-y-3">
            {subjects.map((subject) => (
              <div
                key={subject.id}
                className="p-4 rounded-xl border-2 border-gray-100 hover:border-purple-200 transition-all"
                style={{ borderLeftWidth: '6px', borderLeftColor: subject.color }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800 text-lg">{subject.name}</h3>
                    <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>{subject.startTime} - {subject.endTime}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>{subject.days.length} दिन / days</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {subject.days.map(day => (
                        <span key={day} className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full">
                          {day.substring(0, 3)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleEditSubject(subject)}
                      className="p-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-all"
                    >
                      <Edit2 className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDeleteSubject(subject.id)}
                      className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-all"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Timetable View */}
      {Object.keys(timetable).length > 0 && (
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6 overflow-x-auto">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center space-x-2">
            <Brain className="w-6 h-6 text-purple-500" />
            <span>Weekly Timetable</span>
          </h2>

          <div className="min-w-[800px]">
            <div className="grid grid-cols-8 gap-2">
              <div className="font-bold text-gray-700 p-3 bg-gray-50 rounded-lg">Time</div>
              {daysOfWeek.map(day => (
                <div key={day} className="font-bold text-gray-700 p-3 bg-gray-50 rounded-lg text-center">
                  {day}
                </div>
              ))}

              {timeSlots.map((time, idx) => (
                <React.Fragment key={time}>
                  <div className="p-3 bg-gray-50 rounded-lg flex items-center space-x-2">
                    {getTimeIcon(time)}
                    <span className="text-sm font-medium text-gray-600">{time}</span>
                  </div>
                  {daysOfWeek.map(day => {
                    const daySubjects = timetable[day] || [];
                    const subject = daySubjects.find(s => 
                      s.startTime <= time && s.endTime > time
                    );

                    return (
                      <div
                        key={`${day}-${time}`}
                        className={`p-3 rounded-lg min-h-[60px] transition-all ${
                          subject ? 'shadow-md' : 'bg-gray-50/50'
                        }`}
                        style={{
                          backgroundColor: subject ? subject.color + '20' : undefined,
                          borderLeft: subject ? `4px solid ${subject.color}` : undefined
                        }}
                      >
                        {subject && subject.startTime === time && (
                          <div>
                            <p className="font-bold text-sm" style={{ color: subject.color }}>
                              {subject.name}
                            </p>
                            <p className="text-xs text-gray-600 mt-1">
                              {subject.startTime} - {subject.endTime}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {subjects.length === 0 && (
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl p-12 text-center border-2 border-dashed border-purple-200">
          <Calendar className="w-20 h-20 text-purple-300 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-gray-700 mb-2">
            Add Your First Subject
          </h3>
          <p className="text-gray-600">
            अपनी पढ़ाई को व्यवस्थित करने के लिए ऊपर फॉर्म भरें
            <br />
            Fill the form above to organize your study schedule
          </p>
        </div>
      )}
    </div>
  );
}
