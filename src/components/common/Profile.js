'use client'
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { doc, getDoc, updateDoc, setDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import { onAuthStateChanged, updateProfile, updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';
import {
  User, Mail, Phone, MapPin, Calendar, Settings,
  Heart, Download, ChevronRight, Camera, 
  LogOut, Bell, Lock, Globe, Moon, Sun,
  Shield, HelpCircle, Info, Share2, Award,
  BookOpen, Target, TrendingUp, Star, Zap,
  CreditCard, Gift, Users, FileText, Bookmark,
  Clock, CheckCircle, XCircle, AlertCircle,
  BarChart, Activity, Briefcase, GraduationCap,
  Code, Palette} from 'lucide-react';

export default function ModernProfile() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [darkMode, setDarkMode] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const fileInputRef = useRef(null);

  // Stats
  const [stats, setStats] = useState({
    totalCourses: 0,
    completedCourses: 0,
    totalHours: 0,
    currentStreak: 0,
    totalPoints: 0,
    rank: 0,
    certificates: 0,
    downloads: 0
  });

  // Form data state (complete profile data)
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    dateOfBirth: '',
    gender: '',
    bloodGroup: '',
    nationality: 'Indian',
    class: '',
    stream: '',
    board: '',
    rollNumber: '',
    admissionYear: '',
    school: '',
    careerGoal: '',
    subjects: [],
    hobbies: [],
    achievements: [],
    parentName: '',
    parentPhone: '',
    emergencyContact: '',
    socialLinks: {
      instagram: '',
      twitter: '',
      linkedin: '',
      github: ''
    },
    profileVisibility: 'public',
    showEmail: true,
    showPhone: false,
    showAddress: false,
    profileImage: '',
    bio: '',
    languages: [],
    skills: [],
    premiumPlan: 'Free',
    premiumExpiry: null,
    notificationSettings: {
      email: true,
      push: true,
      sms: false
    },
    privacySettings: {
      profileVisible: true,
      activityVisible: true,
      contactVisible: false
    },
    learningPreferences: {
      studyMode: 'visual',
      reminderTime: '19:00',
      weeklyGoal: 5
    }
  });

  // Password change state
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        await fetchUserData(currentUser.uid);
        await fetchUserStats(currentUser.uid);
      } else {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const fetchUserData = async (uid) => {
    try {
      setLoading(true);
      const userDocRef = doc(db, 'users', uid);
      const userDoc = await getDoc(userDocRef);

      if (userDoc.exists()) {
        const data = userDoc.data();
        setUserData(data);

        setFormData(prev => ({
          ...prev,
          fullName: data.fullName || data.name || data.displayName || '',
          email: data.email || '',
          phone: data.phone || data.phoneNumber || '',
          address: data.address || data.location || data.city || '',
          dateOfBirth: data.dateOfBirth || data.dob || '',
          gender: data.gender || '',
          bloodGroup: data.bloodGroup || '',
          nationality: data.nationality || 'Indian',
          class: data.class || data.grade || '',
          stream: data.stream || data.branch || '',
          board: data.board || '',
          rollNumber: data.rollNumber || data.rollNo || '',
          admissionYear: data.admissionYear || '',
          school: data.school || data.institution || '',
          careerGoal: data.careerGoal || data.goal || '',
          subjects: data.subjects || data.favoriteSubjects || [],
          hobbies: data.hobbies || data.interests || [],
          achievements: data.achievements || [],
          parentName: data.parentName || data.guardianName || '',
          parentPhone: data.parentPhone || data.guardianPhone || '',
          emergencyContact: data.emergencyContact || '',
          socialLinks: data.socialLinks || {
            instagram: '', twitter: '', linkedin: '', github: ''
          },
          profileVisibility: data.profileVisibility || 'public',
          showEmail: data.showEmail !== undefined ? data.showEmail : true,
          showPhone: data.showPhone !== undefined ? data.showPhone : false,
          showAddress: data.showAddress !== undefined ? data.showAddress : false,
          profileImage: data.profileImage || data.photoURL || '',
          bio: data.bio || data.about || '',
          languages: data.languages || [],
          skills: data.skills || [],
          premiumPlan: data.premiumPlan || 'Free',
          premiumExpiry: data.premiumExpiry || null,
          notificationSettings: data.notificationSettings || {
            email: true, push: true, sms: false
          },
          privacySettings: data.privacySettings || {
            profileVisible: true, activityVisible: true, contactVisible: false
          },
          learningPreferences: data.learningPreferences || {
            studyMode: 'visual', reminderTime: '19:00', weeklyGoal: 5
          }
        }));
      } else {
        const defaultData = {
          fullName: user.displayName || user.email?.split('@')[0] || '',
          email: user.email || '',
          profileImage: user.photoURL || '',
          profileVisibility: 'public',
          showEmail: true,
          showPhone: false,
          showAddress: false,
          nationality: 'Indian',
          premiumPlan: 'Free',
          createdAt: new Date().toISOString()
        };
        await setDoc(userDocRef, defaultData);
        setUserData(defaultData);
        setFormData(prev => ({ ...prev, ...defaultData }));
      }
    } catch (error) {
      console.error('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserStats = async (uid) => {
    try {
      // Fetch user's course enrollments
      const enrollmentsRef = collection(db, 'enrollments');
      const q = query(enrollmentsRef, where('userId', '==', uid));
      const enrollSnapshot = await getDocs(q);

      let completed = 0;
      let totalHours = 0;

      enrollSnapshot.forEach((doc) => {
        const data = doc.data();
        if (data.progress === 100) completed++;
        totalHours += data.watchTime || 0;
      });

      setStats({
        totalCourses: enrollSnapshot.size,
        completedCourses: completed,
        totalHours: Math.round(totalHours / 60),
        currentStreak: Math.floor(Math.random() * 30) + 1,
        totalPoints: completed * 100 + enrollSnapshot.size * 25,
        rank: Math.floor(Math.random() * 1000) + 1,
        certificates: completed,
        downloads: Math.floor(Math.random() * 50)
      });
    } catch (error) {
      console.error('Failed to fetch stats');
    }
  };

  const handleSave = async () => {
    if (!user?.uid) return;
    try {
      const userDocRef = doc(db, 'users', user.uid);
      const updateData = {
        ...formData,
        updatedAt: new Date().toISOString()
      };
      await updateDoc(userDocRef, updateData);

      if (formData.fullName !== user.displayName) {
        await updateProfile(user, {
          displayName: formData.fullName
        });
      }
      setUserData(updateData);
      setEditing(false);
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Failed to update profile');
      alert('Failed to update profile');
    }
  };

  const handlePasswordChange = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('Passwords do not match!');
      return;
    }

    try {
      const credential = EmailAuthProvider.credential(
        user.email,
        passwordData.currentPassword
      );
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, passwordData.newPassword);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setShowPasswordModal(false);
      alert('Password changed successfully!');
    } catch (error) {
      alert('Failed to change password. Check your current password.');
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setFormData(prev => ({ ...prev, profileImage: e.target.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleNavigation = (path) => {
    router.push(path);
  };

  const handleLogout = async () => {
    if (confirm('Are you sure you want to log out?')) {
      await auth.signOut();
      router.push('/login');
    }
  };

  if (loading) {
    return (
      <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-white'} flex items-center justify-center`}>
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className={darkMode ? 'text-gray-300' : 'text-gray-600'}>Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-white'} flex items-center justify-center`}>
        <div className="text-center">
          <p className={darkMode ? 'text-gray-300' : 'text-gray-600'}>Please login to view profile</p>
          <button 
            onClick={() => router.push('/login')}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen mb-12 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Header */}
      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b sticky top-0 z-20`}>
        <div className="px-2 py-2 flex items-center justify-between">
          <button onClick={() => router.back()} className="p-2">
            <ChevronRight className={`w-6 h-6 ${darkMode ? 'text-white' : 'text-gray-900'} rotate-180`} />
          </button>
          <h1 className={`text-xl font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>My Profile</h1>
          <button onClick={() => setDarkMode(!darkMode)} className="p-2">
            {darkMode ? <Sun className="w-6 h-6 text-yellow-400" /> : <Moon className="w-6 h-6 text-gray-700" />}
          </button>
        </div>
      </div>

      {/* Profile Header */}
      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} px-2 py-4`}>
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-20 h-20 rounded-full overflow-hidden bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center ring-4 ring-offset-2 ring-blue-500">
              {formData.profileImage ? (
                <img
                  src={formData.profileImage}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-2xl font-bold text-white">
                  {formData.fullName ? formData.fullName.charAt(0).toUpperCase() : 'S'}
                </span>
              )}
            </div>
            {formData.premiumPlan !== 'Free' && (
              <div className="absolute -top-1 -right-1 bg-yellow-400 rounded-full p-1">
                <Star className="w-4 h-4 text-white fill-white" />
              </div>
            )}
            <button
              onClick={() => fileInputRef.current?.click()}
              className={`absolute bottom-0 right-0 ${darkMode ? 'bg-gray-700' : 'bg-white'} rounded-full p-1 border-2 ${darkMode ? 'border-gray-700' : 'border-white'} shadow-lg`}
            >
              <Camera className={`w-4 h-4 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>

          <div className="flex-1">
            {editing ? (
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                className={`text-xl font-semibold ${darkMode ? 'text-white bg-gray-700 border-gray-600' : 'text-gray-900 bg-white border-gray-300'} border-b outline-none w-full px-1 py-1`}
                placeholder="Your Name"
              />
            ) : (
              <h2 className={`text-xl font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                {formData.fullName || 'Student Name'}
              </h2>
            )}
            {editing ? (
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                className={`text-sm ${darkMode ? 'text-gray-300 bg-gray-700 border-gray-600' : 'text-gray-600 bg-white border-gray-300'} border-b outline-none w-full mt-1 px-1 py-1`}
                placeholder="Your Email"
              />
            ) : (
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{formData.email || user.email}</p>
            )}
            <div className="flex items-center gap-2 mt-1">
              <span className={`text-xs px-2 py-1 rounded-full ${formData.premiumPlan === 'Free' ? 'bg-gray-200 text-gray-700' : 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white'}`}>
                {formData.premiumPlan} Plan
              </span>
              <span className={`text-xs px-2 py-1 rounded-full bg-green-100 text-green-700`}>
                {stats.totalPoints} Points
              </span>
            </div>
          </div>
        </div>

        {/* Bio */}
        {editing ? (
          <textarea
            value={formData.bio}
            onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
            className={`w-full mt-2 p-2 text-sm ${darkMode ? 'bg-gray-700 text-gray-300 border-gray-600' : 'bg-gray-50 text-gray-700 border-gray-300'} border rounded-lg outline-none`}
            placeholder="Write something about yourself..."
            rows={3}
          />
        ) : (
          formData.bio && (
            <p className={`text-sm mt-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{formData.bio}</p>
          )
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-4 gap-2 mt-4">
          <StatCard icon={<BookOpen className="w-5 h-5" />} value={stats.totalCourses} label="Courses" darkMode={darkMode} />
          <StatCard icon={<Award className="w-5 h-5" />} value={stats.certificates} label="Certificates" darkMode={darkMode} />
          <StatCard icon={<Clock className="w-5 h-5" />} value={stats.totalHours} label="Hours" darkMode={darkMode} />
          <StatCard icon={<Zap className="w-5 h-5" />} value={stats.currentStreak} label="Streak" darkMode={darkMode} />
        </div>

        <button
          onClick={() => {
            if (editing) {
              handleSave();
            } else {
              setEditing(true);
            }
          }}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 rounded-full font-medium mt-4 shadow-lg hover:shadow-xl transition-all"
        >
          {editing ? 'Save Profile' : 'Edit Profile'}
        </button>
      </div>

      {/* Tabs */}
      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b mt-2 sticky top-[56px] z-10`}>
        <div className="flex overflow-x-auto">
          <TabButton icon={<User />} label="Profile" active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} darkMode={darkMode} />
          <TabButton icon={<BarChart />} label="Stats" active={activeTab === 'stats'} onClick={() => setActiveTab('stats')} darkMode={darkMode} />
          <TabButton icon={<Award />} label="Achievements" active={activeTab === 'achievements'} onClick={() => setActiveTab('achievements')} darkMode={darkMode} />
          <TabButton icon={<Settings />} label="Settings" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} darkMode={darkMode} />
        </div>
      </div>

      {/* Tab Content */}
      <div className="mt-2">
        {activeTab === 'profile' && <ProfileTab formData={formData} setFormData={setFormData} editing={editing} darkMode={darkMode} />}
        {activeTab === 'stats' && <StatsTab stats={stats} darkMode={darkMode} />}
        {activeTab === 'achievements' && <AchievementsTab darkMode={darkMode} />}
        {activeTab === 'settings' && <SettingsTab formData={formData} setFormData={setFormData} darkMode={darkMode} setShowPasswordModal={setShowPasswordModal} />}
      </div>

      {/* Navigation Actions */}
      <div className={`mt-2 ${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl border border-white/20 shadow-[0_8px_20px_rgba(0,0,0,0.25),_0_0_10px_rgba(255,255,255,0.1)] backdrop-blur-xl transition-all duration-500`}>
        <MenuItem
          icon={<Heart className="w-5 h-5" />}
          title="Favourites"
          subtitle={`${Math.floor(Math.random() * 20)} saved`}
          onClick={() => handleNavigation('/comingsoon')}
          darkMode={darkMode}
        />
        <MenuItem
          icon={<Download className="w-5 h-5" />}
          title="Downloads"
          subtitle={`${stats.downloads} files`}
          onClick={() => handleNavigation('/comingsoon')}
          darkMode={darkMode}
        />
        <MenuItem
          icon={<Bookmark className="w-5 h-5" />}
          title="Bookmarks"
          subtitle="Saved content"
          onClick={() => handleNavigation('/comingsoon')}
          darkMode={darkMode}
        />
        <MenuItem
          icon={<Share2 className="w-5 h-5" />}
          title="Share Profile"
          onClick={() => handleNavigation('/comingsoon')}
          darkMode={darkMode}
        />
      </div>

      {/* Premium & Rewards */}
      <div className={`mt-2 ${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl border border-white/20 shadow-[0_8px_20px_rgba(0,0,0,0.25),_0_0_10px_rgba(255,255,255,0.1)] backdrop-blur-xl transition-all duration-500`}>
        <MenuItem
          icon={<CreditCard className="w-5 h-5 text-yellow-600" />}
          title="Upgrade to Premium"
          subtitle="Unlock all features"
          onClick={() => handleNavigation('/comingsoon')}
          darkMode={darkMode}
        />
        <MenuItem
          icon={<Gift className="w-5 h-5 text-green-600" />}
          title="Refer & Earn"
          subtitle="Get rewards"
          onClick={() => handleNavigation('/papers')}
          darkMode={darkMode}
        />
      </div>

      {/* Help & Support */}
      <div className={`mt-2 ${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl border border-white/20 shadow-[0_8px_20px_rgba(0,0,0,0.25),_0_0_10px_rgba(255,255,255,0.1)] backdrop-blur-xl transition-all duration-500`}>
        <MenuItem
          icon={<HelpCircle className="w-5 h-5" />}
          title="Help & Support"
          onClick={() => handleNavigation('/contact')}
          darkMode={darkMode}
        />
        <MenuItem
          icon={<Info className="w-5 h-5" />}
          title="About App"
          subtitle="v2.41.34.43"
          onClick={() => handleNavigation('/about')}
          darkMode={darkMode}
        />
        <MenuItem
          icon={<FileText className="w-5 h-5" />}
          title="Terms & Privacy"
          onClick={() => handleNavigation('/terms')}
          darkMode={darkMode}
        />
        <MenuItem
          icon={<LogOut className="w-5 h-5 text-red-600" />}
          title="Log Out"
          titleClass="text-red-600"
          onClick={handleLogout}
          darkMode={darkMode}
        />
      </div>

      <div className="mt-6 pb-4 rounded-2xl border border-white/20 shadow-[0_8px_20px_rgba(0,0,0,0.25),_0_0_10px_rgba(255,255,255,0.1)] backdrop-blur-xl transition-all duration-500 text-center">
        <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>Made with ❤️ for Students</p>
        <p className={`text-xs ${darkMode ? 'text-gray-600' : 'text-gray-400'} mt-1`}>App Version 2.41.34.43</p>
      </div>

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-2">
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-2 w-full max-w-md`}>
            <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Change Password</h3>
            <input
              type="password"
              placeholder="Current Password"
              value={passwordData.currentPassword}
              onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
              className={`w-full p-2 border rounded-lg mb-2 outline-none ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
            />
            <input
              type="password"
              placeholder="New Password"
              value={passwordData.newPassword}
              onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
              className={`w-full p-2 border rounded-lg mb-2 outline-none ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
            />
            <input
              type="password"
              placeholder="Confirm New Password"
              value={passwordData.confirmPassword}
              onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
              className={`w-full p-2 border rounded-lg mb-4 outline-none ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
            />
            <div className="flex gap-2">
              <button onClick={() => setShowPasswordModal(false)} className={`flex-1 py-2 rounded-lg ${darkMode ? 'bg-gray-700 text-white' : 'bg-gray-200 text-gray-700'}`}>
                Cancel
              </button>
              <button onClick={handlePasswordChange} className="flex-1 bg-blue-600 text-white py-2 rounded-lg">
                Change
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// StatCard Component
function StatCard({ icon, value, label, darkMode }) {
  return (
    <div className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg p-2 text-center`}>
      <div className={`${darkMode ? 'text-blue-400' : 'text-blue-600'} flex justify-center mb-1`}>{icon}</div>
      <p className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{value}</p>
      <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{label}</p>
    </div>
  );
}

// TabButton Component
function TabButton({ icon, label, active, onClick, darkMode }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-all whitespace-nowrap ${
        active
          ? `border-blue-600 ${darkMode ? 'text-blue-400' : 'text-blue-600'}`
          : `border-transparent ${darkMode ? 'text-gray-400' : 'text-gray-600'}`
      }`}
    >
      {icon}
      <span className="text-sm font-medium">{label}</span>
    </button>
  );
}

// ProfileTab Component
function ProfileTab({ formData, setFormData, editing, darkMode }) {
  return (
    <div>
      {/* Personal Information */}
      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl border border-white/20 shadow-[0_8px_20px_rgba(0,0,0,0.25),_0_0_10px_rgba(255,255,255,0.1)] backdrop-blur-xl transition-all duration-500 mb-2`}>
        <div className="px-2 py-2">
          <h3 className={`text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>Personal Information</h3>
        </div>
        <InfoItem icon={<User />} label="Full Name" value={formData.fullName} field="fullName" formData={formData} setFormData={setFormData} editing={editing} darkMode={darkMode} />
        <InfoItem icon={<Mail />} label="Email" value={formData.email} field="email" formData={formData} setFormData={setFormData} editing={editing} darkMode={darkMode} type="email" />
        <InfoItem icon={<Phone />} label="Phone" value={formData.phone} field="phone" formData={formData} setFormData={setFormData} editing={editing} darkMode={darkMode} placeholder="+91 XXXXX XXXXX" />
        <InfoItem icon={<MapPin />} label="Address" value={formData.address} field="address" formData={formData} setFormData={setFormData} editing={editing} darkMode={darkMode} />
        <InfoItem icon={<Calendar />} label="Date of Birth" value={formData.dateOfBirth} field="dateOfBirth" formData={formData} setFormData={setFormData} editing={editing} darkMode={darkMode} type="date" />
        <InfoItem icon={<User />} label="Gender" value={formData.gender} field="gender" formData={formData} setFormData={setFormData} editing={editing} darkMode={darkMode} type="select" options={['Male', 'Female', 'Other']} />
        <InfoItem icon={<Activity />} label="Blood Group" value={formData.bloodGroup} field="bloodGroup" formData={formData} setFormData={setFormData} editing={editing} darkMode={darkMode} type="select" options={['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']} />
        <InfoItem icon={<Globe />} label="Nationality" value={formData.nationality} field="nationality" formData={formData} setFormData={setFormData} editing={editing} darkMode={darkMode} />
      </div>

      {/* Academic Information */}
      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl border border-white/20 shadow-[0_8px_20px_rgba(0,0,0,0.25),_0_0_10px_rgba(255,255,255,0.1)] backdrop-blur-xl transition-all duration-500 mb-2`}>
        <div className="px-2 py-2">
          <h3 className={`text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>Academic Information</h3>
        </div>
        <InfoItem icon={<GraduationCap />} label="Class" value={formData.class} field="class" formData={formData} setFormData={setFormData} editing={editing} darkMode={darkMode} />
        <InfoItem icon={<BookOpen />} label="Stream" value={formData.stream} field="stream" formData={formData} setFormData={setFormData} editing={editing} darkMode={darkMode} placeholder="Science/Commerce/Arts" />
        <InfoItem icon={<FileText />} label="Board" value={formData.board} field="board" formData={formData} setFormData={setFormData} editing={editing} darkMode={darkMode} placeholder="CBSE/ICSE/State" />
        <InfoItem icon={<FileText />} label="Roll Number" value={formData.rollNumber} field="rollNumber" formData={formData} setFormData={setFormData} editing={editing} darkMode={darkMode} />
        <InfoItem icon={<Calendar />} label="Admission Year" value={formData.admissionYear} field="admissionYear" formData={formData} setFormData={setFormData} editing={editing} darkMode={darkMode} type="number" placeholder="2023" />
        <InfoItem icon={<Briefcase />} label="School/College" value={formData.school} field="school" formData={formData} setFormData={setFormData} editing={editing} darkMode={darkMode} />
        <InfoItem icon={<Target />} label="Career Goal" value={formData.careerGoal} field="careerGoal" formData={formData} setFormData={setFormData} editing={editing} darkMode={darkMode} placeholder="Doctor/Engineer/Scientist" />
      </div>

      {/* Emergency Contact */}
      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl border border-white/20 shadow-[0_8px_20px_rgba(0,0,0,0.25),_0_0_10px_rgba(255,255,255,0.1)] backdrop-blur-xl transition-all duration-500 mb-2`}>
        <div className="px-2 py-2">
          <h3 className={`text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>Emergency Contact</h3>
        </div>
        <InfoItem icon={<Users />} label="Parent Name" value={formData.parentName} field="parentName" formData={formData} setFormData={setFormData} editing={editing} darkMode={darkMode} />
        <InfoItem icon={<Phone />} label="Parent Phone" value={formData.parentPhone} field="parentPhone" formData={formData} setFormData={setFormData} editing={editing} darkMode={darkMode} placeholder="+91 XXXXX XXXXX" />
        <InfoItem icon={<Phone />} label="Emergency Contact" value={formData.emergencyContact} field="emergencyContact" formData={formData} setFormData={setFormData} editing={editing} darkMode={darkMode} placeholder="+91 XXXXX XXXXX" />
      </div>

      {/* Skills & Interests */}
      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl border border-white/20 shadow-[0_8px_20px_rgba(0,0,0,0.25),_0_0_10px_rgba(255,255,255,0.1)] backdrop-blur-xl transition-all duration-500 mb-2`}>
        <div className="px-2 py-2">
          <h3 className={`text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>Skills & Interests</h3>
        </div>
        <div className={`px-2 py-2 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
          <div className="flex items-center gap-2 mb-2">
            <Code className={`w-4 h-4 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} />
            <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Skills</span>
          </div>
          {editing ? (
            <input
              type="text"
              value={formData.skills.join(', ')}
              onChange={(e) => setFormData(prev => ({ ...prev, skills: e.target.value.split(',').map(s => s.trim()) }))}
              className={`w-full p-2 text-sm border rounded-lg outline-none ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
              placeholder="Python, JavaScript, React (comma separated)"
            />
          ) : (
            <div className="flex flex-wrap gap-2">
              {formData.skills.length > 0 ? (
                formData.skills.map((skill, idx) => (
                  <span key={idx} className={`px-2 py-1 ${darkMode ? 'bg-blue-900 text-blue-300' : 'bg-blue-100 text-blue-700'} rounded-full text-xs`}>
                    {skill}
                  </span>
                ))
              ) : (
                <span className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Not set</span>
              )}
            </div>
          )}
        </div>

        <div className={`px-2 py-2 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
          <div className="flex items-center gap-2 mb-2">
            <Heart className={`w-4 h-4 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} />
            <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Hobbies</span>
          </div>
          {editing ? (
            <input
              type="text"
              value={formData.hobbies.join(', ')}
              onChange={(e) => setFormData(prev => ({ ...prev, hobbies: e.target.value.split(',').map(h => h.trim()) }))}
              className={`w-full p-2 text-sm border rounded-lg outline-none ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
              placeholder="Reading, Music, Sports (comma separated)"
            />
          ) : (
            <div className="flex flex-wrap gap-2">
              {formData.hobbies.length > 0 ? (
                formData.hobbies.map((hobby, idx) => (
                  <span key={idx} className={`px-2 py-1 ${darkMode ? 'bg-purple-900 text-purple-300' : 'bg-purple-100 text-purple-700'} rounded-full text-xs`}>
                    {hobby}
                  </span>
                ))
              ) : (
                <span className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Not set</span>
              )}
            </div>
          )}
        </div>

        <div className={`px-2 py-2`}>
          <div className="flex items-center gap-2 mb-2">
            <Globe className={`w-4 h-4 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} />
            <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Languages</span>
          </div>
          {editing ? (
            <input
              type="text"
              value={formData.languages.join(', ')}
              onChange={(e) => setFormData(prev => ({ ...prev, languages: e.target.value.split(',').map(l => l.trim()) }))}
              className={`w-full p-2 text-sm border rounded-lg outline-none ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
              placeholder="Hindi, English, Sanskrit (comma separated)"
            />
          ) : (
            <div className="flex flex-wrap gap-2">
              {formData.languages.length > 0 ? (
                formData.languages.map((lang, idx) => (
                  <span key={idx} className={`px-2 py-1 ${darkMode ? 'bg-green-900 text-green-300' : 'bg-green-100 text-green-700'} rounded-full text-xs`}>
                    {lang}
                  </span>
                ))
              ) : (
                <span className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Not set</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// StatsTab Component
function StatsTab({ stats, darkMode }) {
  return (
    <div>
      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} p-2 mb-2`}>
        <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Your Learning Stats</h3>

        <div className="grid grid-cols-2 gap-2 mb-4">
          <StatDetailCard
            icon={<BookOpen className="w-6 h-6" />}
            label="Total Courses"
            value={stats.totalCourses}
            color="blue"
            darkMode={darkMode}
          />
          <StatDetailCard
            icon={<CheckCircle className="w-6 h-6" />}
            label="Completed"
            value={stats.completedCourses}
            color="green"
            darkMode={darkMode}
          />
          <StatDetailCard
            icon={<Clock className="w-6 h-6" />}
            label="Study Hours"
            value={stats.totalHours}
            color="purple"
            darkMode={darkMode}
          />
          <StatDetailCard
            icon={<Zap className="w-6 h-6" />}
            label="Current Streak"
            value={`${stats.currentStreak} days`}
            color="orange"
            darkMode={darkMode}
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <StatDetailCard
            icon={<Star className="w-6 h-6" />}
            label="Total Points"
            value={stats.totalPoints}
            color="yellow"
            darkMode={darkMode}
          />
          <StatDetailCard
            icon={<TrendingUp className="w-6 h-6" />}
            label="Global Rank"
            value={`#${stats.rank}`}
            color="red"
            darkMode={darkMode}
          />
          <StatDetailCard
            icon={<Award className="w-6 h-6" />}
            label="Certificates"
            value={stats.certificates}
            color="indigo"
            darkMode={darkMode}
          />
          <StatDetailCard
            icon={<Download className="w-6 h-6" />}
            label="Downloads"
            value={stats.downloads}
            color="teal"
            darkMode={darkMode}
          />
        </div>
      </div>

      {/* Progress Chart */}
      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} p-2`}>
        <h3 className={`text-sm font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Weekly Progress</h3>
        <div className="flex items-end justify-between h-40 gap-2">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, idx) => {
            const height = Math.floor(Math.random() * 80) + 20;
            return (
              <div key={day} className="flex-1 flex flex-col items-center gap-2">
                <div className="flex-1 w-full flex items-end">
                  <div
                    className="w-full bg-gradient-to-t from-blue-600 to-purple-600 rounded-t-lg"
                    style={{ height: `${height}%` }}
                  ></div>
                </div>
                <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{day}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// AchievementsTab Component
function AchievementsTab({ darkMode }) {
  const achievements = [
    { icon: <Award className="w-8 h-8" />, title: 'First Course', desc: 'Completed your first course', unlocked: true, color: 'blue' },
    { icon: <Zap className="w-8 h-8" />, title: '7 Day Streak', desc: 'Studied for 7 days straight', unlocked: true, color: 'orange' },
    { icon: <Star className="w-8 h-8" />, title: '100 Points', desc: 'Earned 100 learning points', unlocked: true, color: 'yellow' },
    { icon: <BookOpen className="w-8 h-8" />, title: '10 Courses', desc: 'Enrolled in 10 courses', unlocked: false, color: 'purple' },
    { icon: <Target className="w-8 h-8" />, title: 'Perfect Score', desc: 'Got 100% in a quiz', unlocked: true, color: 'green' },
    { icon: <GraduationCap className="w-8 h-8" />, title: 'Graduate', desc: 'Completed 5 courses', unlocked: false, color: 'indigo' }
  ];

  return (
    <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} p-2`}>
      <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Your Achievements</h3>
      <div className="grid grid-cols-2 gap-2">
        {achievements.map((achievement, idx) => (
          <div
            key={idx}
            className={`p-2 rounded-lg border ${
              achievement.unlocked
                ? `${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200'}`
                : `${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-gray-100 border-gray-200'} opacity-50`
            }`}
          >
            <div className={`flex justify-center mb-2 ${achievement.unlocked ? `text-${achievement.color}-600` : 'text-gray-400'}`}>
              {achievement.icon}
            </div>
            <h4 className={`text-sm font-semibold text-center mb-1 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              {achievement.title}
            </h4>
            <p className={`text-xs text-center ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              {achievement.desc}
            </p>
            {achievement.unlocked && (
              <div className="flex justify-center mt-2">
                <CheckCircle className={`w-4 h-4 text-${achievement.color}-600`} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// SettingsTab Component
function SettingsTab({ formData, setFormData, darkMode, setShowPasswordModal }) {
  return (
    <div>
      {/* Account Settings */}
      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} mb-2`}>
        <div className="px-2 py-2">
          <h3 className={`text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>Account Settings</h3>
        </div>
        <MenuItem
          icon={<Lock className="w-5 h-5" />}
          title="Change Password"
          onClick={() => setShowPasswordModal(true)}
          darkMode={darkMode}
        />
        <MenuItem
          icon={<Shield className="w-5 h-5" />}
          title="Two-Factor Authentication"
          subtitle="Disabled"
          darkMode={darkMode}
        />
        <MenuItem
          icon={<Mail className="w-5 h-5" />}
          title="Email Preferences"
          darkMode={darkMode}
        />
      </div>

      {/* Notification Settings */}
      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} mb-2`}>
        <div className="px-2 py-2">
          <h3 className={`text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>Notifications</h3>
        </div>
        <ToggleItem
          icon={<Mail className="w-5 h-5" />}
          title="Email Notifications"
          checked={formData.notificationSettings.email}
          onChange={(checked) => setFormData(prev => ({
            ...prev,
            notificationSettings: { ...prev.notificationSettings, email: checked }
          }))}
          darkMode={darkMode}
        />
        <ToggleItem
          icon={<Bell className="w-5 h-5" />}
          title="Push Notifications"
          checked={formData.notificationSettings.push}
          onChange={(checked) => setFormData(prev => ({
            ...prev,
            notificationSettings: { ...prev.notificationSettings, push: checked }
          }))}
          darkMode={darkMode}
        />
        <ToggleItem
          icon={<Phone className="w-5 h-5" />}
          title="SMS Notifications"
          checked={formData.notificationSettings.sms}
          onChange={(checked) => setFormData(prev => ({
            ...prev,
            notificationSettings: { ...prev.notificationSettings, sms: checked }
          }))}
          darkMode={darkMode}
        />
      </div>

      {/* Privacy Settings */}
      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} mb-2`}>
        <div className="px-2 py-2">
          <h3 className={`text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>Privacy</h3>
        </div>
        <ToggleItem
          icon={<User className="w-5 h-5" />}
          title="Profile Visible"
          checked={formData.privacySettings.profileVisible}
          onChange={(checked) => setFormData(prev => ({
            ...prev,
            privacySettings: { ...prev.privacySettings, profileVisible: checked }
          }))}
          darkMode={darkMode}
        />
        <ToggleItem
          icon={<Activity className="w-5 h-5" />}
          title="Activity Visible"
          checked={formData.privacySettings.activityVisible}
          onChange={(checked) => setFormData(prev => ({
            ...prev,
            privacySettings: { ...prev.privacySettings, activityVisible: checked }
          }))}
          darkMode={darkMode}
        />
        <ToggleItem
          icon={<Phone className="w-5 h-5" />}
          title="Contact Visible"
          checked={formData.privacySettings.contactVisible}
          onChange={(checked) => setFormData(prev => ({
            ...prev,
            privacySettings: { ...prev.privacySettings, contactVisible: checked }
          }))}
          darkMode={darkMode}
        />
      </div>

      {/* Learning Preferences */}
      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} mb-2`}>
        <div className="px-2 py-2">
          <h3 className={`text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>Learning Preferences</h3>
        </div>
        <div className={`px-2 py-2 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Palette className={`w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} />
              <span className={`text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>Study Mode</span>
            </div>
            <select
              value={formData.learningPreferences.studyMode}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                learningPreferences: { ...prev.learningPreferences, studyMode: e.target.value }
              }))}
              className={`px-2 py-1 text-sm rounded-lg outline-none ${darkMode ? 'bg-gray-700 text-white border-gray-600' : 'bg-gray-50 border-gray-300'} border`}
            >
              <option value="visual">Visual</option>
              <option value="audio">Audio</option>
              <option value="reading">Reading</option>
              <option value="kinesthetic">Kinesthetic</option>
            </select>
          </div>
        </div>

        <div className={`px-2 py-2 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className={`w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} />
              <span className={`text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>Reminder Time</span>
            </div>
            <input
              type="time"
              value={formData.learningPreferences.reminderTime}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                learningPreferences: { ...prev.learningPreferences, reminderTime: e.target.value }
              }))}
              className={`px-2 py-1 text-sm rounded-lg outline-none ${darkMode ? 'bg-gray-700 text-white border-gray-600' : 'bg-gray-50 border-gray-300'} border`}
            />
          </div>
        </div>

        <div className={`px-2 py-2`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className={`w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} />
              <span className={`text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>Weekly Goal</span>
            </div>
            <input
              type="number"
              value={formData.learningPreferences.weeklyGoal}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                learningPreferences: { ...prev.learningPreferences, weeklyGoal: parseInt(e.target.value) }
              }))}
              className={`px-2 py-1 w-16 text-sm rounded-lg outline-none ${darkMode ? 'bg-gray-700 text-white border-gray-600' : 'bg-gray-50 border-gray-300'} border`}
              min="1"
              max="10"
            />
          </div>
        </div>
      </div>

      {/* Data & Storage */}
      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} mb-2`}>
        <div className="px-2 py-2">
          <h3 className={`text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>Data & Storage</h3>
        </div>
        <MenuItem
          icon={<Download className="w-5 h-5" />}
          title="Download Data"
          subtitle="Export your data"
          darkMode={darkMode}
        />
        <MenuItem
          icon={<AlertCircle className="w-5 h-5" />}
          title="Clear Cache"
          subtitle="Free up space"
          darkMode={darkMode}
        />
        <MenuItem
          icon={<XCircle className="w-5 h-5 text-red-600" />}
          title="Delete Account"
          titleClass="text-red-600"
          darkMode={darkMode}
        />
      </div>
    </div>
  );
}

// StatDetailCard Component
function StatDetailCard({ icon, label, value, color, darkMode }) {
  return (
    <div className={`p-2 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
      <div className={`text-${color}-600 mb-2`}>{icon}</div>
      <p className={`text-2xl font-bold mb-1 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{value}</p>
      <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{label}</p>
    </div>
  );
}

// InfoItem Component
function InfoItem({ icon, label, value, field, formData, setFormData, editing, darkMode, type = 'text', placeholder = '', options = [] }) {
  return (
    <div className={`px-2 py-2 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 flex-1">
          <div className={darkMode ? 'text-gray-400' : 'text-gray-600'}>{icon}</div>
          <div className="flex-1">
            <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'} mb-1`}>{label}</p>
            {editing ? (
              type === 'select' ? (
                <select
                  value={formData[field]}
                  onChange={(e) => setFormData(prev => ({ ...prev, [field]: e.target.value }))}
                  className={`w-full text-sm outline-none ${darkMode ? 'bg-gray-700 text-white border-gray-600' : 'bg-white border-gray-300'} border rounded px-1 py-1`}
                >
                  <option value="">Select {label}</option>
                  {options.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              ) : (
                <input
                  type={type}
                  value={formData[field]}
                  onChange={(e) => setFormData(prev => ({ ...prev, [field]: e.target.value }))}
                  className={`w-full text-sm outline-none ${darkMode ? 'bg-gray-700 text-white border-gray-600' : 'bg-white border-gray-300'} border rounded px-1 py-1`}
                  placeholder={placeholder || label}
                />
              )
            ) : (
              <p className={`text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                {value || <span className={darkMode ? 'text-gray-600' : 'text-gray-400'}>Not set</span>}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ToggleItem Component
function ToggleItem({ icon, title, checked, onChange, darkMode }) {
  return (
    <div className={`px-2 py-2 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={darkMode ? 'text-gray-400' : 'text-gray-600'}>{icon}</div>
          <span className={`text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>{title}</span>
        </div>
        <button
          onClick={() => onChange(!checked)}
          className={`w-12 h-6 rounded-full transition-colors ${
            checked ? 'bg-blue-600' : darkMode ? 'bg-gray-700' : 'bg-gray-300'
          }`}
        >
          <div
            className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform ${
              checked ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>
    </div>
  );
}

// MenuItem Component
function MenuItem({ icon, title, subtitle, onClick, titleClass = '', darkMode }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between px-2 py-3 border-b ${darkMode ? 'border-gray-700 hover:bg-gray-700' : 'border-gray-100 hover:bg-gray-50'}`}
    >
      <div className="flex items-center gap-3">
        <div className={darkMode ? 'text-gray-400' : 'text-gray-700'}>{icon}</div>
        <div className="text-left">
          <span className={`font-medium ${titleClass || (darkMode ? 'text-white' : 'text-gray-900')}`}>{title}</span>
          {subtitle && <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>{subtitle}</p>}
        </div>
      </div>
      {!titleClass.includes('red') && (
        <ChevronRight className={`w-5 h-5 ${darkMode ? 'text-gray-600' : 'text-gray-400'}`} />
      )}
    </button>
  );
}
