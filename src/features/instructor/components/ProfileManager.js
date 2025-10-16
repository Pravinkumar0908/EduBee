'use client'
import { useState, useEffect } from 'react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db, auth } from '@/config/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { 
  Settings, User, Bell, Shield, Palette, Globe, 
  Monitor, Moon, Sun, Eye, 
  Save, Camera, Download,
  Mail, 
  Trash2, AlertCircle,
  CheckCircle, Info, 
  Database, Cloud, 
  FileText, 
  ChevronRight,
  MessageSquare
} from 'lucide-react';

export default function ProfileManager() {
  const [activeSection, setActiveSection] = useState('profile');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showSaveNotification, setShowSaveNotification] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  
  // Profile Settings State
  const [profileSettings, setProfileSettings] = useState({
    displayName: '',
    email: '',
    phone: '',
    designation: '',
    institution: '',
    location: '',
    bio: '',
    experience: '',
    qualification: '',
    subjects: [],
    languages: [],
    dateOfBirth: '',
    gender: '',
    photoURL: null,
    instructorId: '',
    classes: [],
    rating: 0,
    totalReviews: 0,
    totalStudents: 0,
    isActive: false,
    isVerified: false,
    role: ''
  });

  // Notification Settings State
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: {
      newStudentEnrollment: true,
      assignmentSubmission: true,
      quizCompletion: false,
      messageReceived: true,
      systemUpdates: false,
      weeklyReport: true
    },
    pushNotifications: {
      newMessage: true,
      studentQuestion: true,
      scheduleReminder: true,
      achievementUnlocked: false,
      systemAlert: true
    },
    smsNotifications: {
      importantUpdates: true,
      emergencyAlerts: true,
      weeklyReport: false
    }
  });

  // Privacy & Security Settings State
  const [securitySettings, setSecuritySettings] = useState({
    twoFactorAuth: false,
    showProfileToStudents: true,
    showContactInfo: false,
    allowDirectMessages: true,
    profileVisibility: 'students',
    dataSharing: false,
    activityTracking: true,
    loginAlerts: true,
    sessionTimeout: '30',
    passwordLastChanged: '2024-01-15'
  });

  // Appearance Settings State
  const [appearanceSettings, setAppearanceSettings] = useState({
    theme: 'light',
    primaryColor: 'blue',
    fontSize: 'medium',
    sidebarCollapsed: false,
    compactMode: false,
    animationsEnabled: true,
    language: 'en',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '12h',
    numberFormat: 'indian'
  });

  // Teaching Preferences State
  const [teachingSettings, setTeachingSettings] = useState({
    autoGradeQuizzes: true,
    allowLateSubmissions: false,
    defaultQuizDuration: '60',
    maxRetakeAttempts: '2',
    showCorrectAnswers: 'after_completion',
    notifyOnCompletion: true,
    requireVideoCompletion: true,
    defaultVideoQuality: '720p',
    autoPlayNext: false,
    showProgress: true,
    enableDiscussions: true,
    moderateComments: true
  });

  // Data & Storage Settings State
  const [dataSettings, setDataSettings] = useState({
    autoBackup: true,
    backupFrequency: 'weekly',
    dataRetention: '2years',
    exportFormat: 'pdf',
    storageUsed: '2.3 GB',
    storageLimit: '10 GB',
    cloudSync: true,
    offlineMode: false
  });

  // Fetch instructor data from Firestore
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        try {
          const instructorDocRef = doc(db, 'instructors', user.uid);
          const instructorDoc = await getDoc(instructorDocRef);

          if (instructorDoc.exists()) {
            const data = instructorDoc.data();
            
            setProfileSettings({
              displayName: data.displayName || '',
              email: data.email || user.email || '',
              phone: data.phone || '',
              designation: data.designation || 'Instructor',
              institution: data.institution || '',
              location: data.location || '',
              bio: data.bio || '',
              experience: data.experience || '',
              qualification: data.qualification || '',
              subjects: data.subjects || [],
              languages: data.languages || [],
              dateOfBirth: data.dateOfBirth || '',
              gender: data.gender || '',
              photoURL: data.photoURL || null,
              instructorId: data.instructorId || '',
              classes: data.classes || [],
              rating: data.rating || 0,
              totalReviews: data.totalReviews || 0,
              totalStudents: data.totalStudents || 0,
              isActive: data.isActive || false,
              isVerified: data.isVerified || false,
              role: data.role || ''
            });
          } else {
            console.log('No instructor document found');
          }
        } catch (error) {
          console.error('Error fetching instructor data:', error);
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
        console.log('No user logged in');
      }
    });

    return () => unsubscribe();
  }, []);

  const saveSettings = async () => {
    if (!currentUser) return;

    try {
      const instructorDocRef = doc(db, 'instructors', currentUser.uid);
      
      await updateDoc(instructorDocRef, {
        displayName: profileSettings.displayName,
        phone: profileSettings.phone,
        designation: profileSettings.designation,
        institution: profileSettings.institution,
        location: profileSettings.location,
        bio: profileSettings.bio,
        experience: profileSettings.experience,
        qualification: profileSettings.qualification,
        subjects: profileSettings.subjects,
        languages: profileSettings.languages,
        dateOfBirth: profileSettings.dateOfBirth,
        gender: profileSettings.gender,
        updatedAt: new Date()
      });

      setShowSaveNotification(true);
      setTimeout(() => setShowSaveNotification(false), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Failed to save settings. Please try again.');
    }
  };

  const settingsSections = [
    {
      id: 'profile',
      title: 'Profile Settings',
      icon: User,
      description: 'Personal information and public profile'
    },
    {
      id: 'notifications',
      title: 'Notifications',
      icon: Bell,
      description: 'Email, push, and SMS notification preferences'
    },
    {
      id: 'security',
      title: 'Privacy & Security',
      icon: Shield,
      description: 'Account security and privacy controls'
    },
    {
      id: 'appearance',
      title: 'Appearance',
      icon: Palette,
      description: 'Theme, colors, and display preferences'
    },
    {
      id: 'teaching',
      title: 'Teaching Preferences',
      icon: FileText,
      description: 'Default settings for courses and assessments'
    },
    {
      id: 'data',
      title: 'Data & Storage',
      icon: Database,
      description: 'Backup, export, and storage management'
    }
  ];

  const renderProfileSettings = () => (
    <div className="space-y-8">
      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Profile Information</h3>
        <p className="text-gray-600 mb-6">Update your personal information and teaching profile</p>
      </div>

      {/* Profile Photo */}
      <div className="bg-white rounded-xl p-6 shadow-sm border">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Profile Photo</h4>
        <div className="flex items-center space-x-6">
          <div className="w-24 h-24 bg-gradient-to-r from-indigo-500 to-blue-500 rounded-full flex items-center justify-center">
            {profileSettings.photoURL ? (
              <img 
                src={profileSettings.photoURL} 
                alt={profileSettings.displayName}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <span className="text-white text-2xl font-bold">
                {profileSettings.displayName ? profileSettings.displayName.split(' ').map(n => n[0]).join('').toUpperCase() : 'U'}
              </span>
            )}
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-600 mb-4">
              Your profile photo helps students recognize you. Recommended size: 400x400px
            </p>
            <div className="flex space-x-3">
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2">
                <Camera className="w-4 h-4" />
                <span>Upload Photo</span>
              </button>
              <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-2">
                <Trash2 className="w-4 h-4" />
                <span>Remove</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Basic Information */}
      <div className="bg-white rounded-xl p-6 shadow-sm border">
        <h4 className="text-lg font-semibold text-gray-900 mb-6">Basic Information</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
            <input
              type="text"
              value={profileSettings.displayName}
              onChange={(e) => setProfileSettings(prev => ({ ...prev, displayName: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
            <input
              type="email"
              value={profileSettings.email}
              readOnly
              className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
            <input
              type="tel"
              value={profileSettings.phone}
              onChange={(e) => setProfileSettings(prev => ({ ...prev, phone: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Designation</label>
            <input
              type="text"
              value={profileSettings.designation}
              onChange={(e) => setProfileSettings(prev => ({ ...prev, designation: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Institution</label>
            <input
              type="text"
              value={profileSettings.institution}
              onChange={(e) => setProfileSettings(prev => ({ ...prev, institution: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
            <input
              type="text"
              value={profileSettings.location}
              onChange={(e) => setProfileSettings(prev => ({ ...prev, location: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        
        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
          <textarea
            rows={4}
            value={profileSettings.bio}
            onChange={(e) => setProfileSettings(prev => ({ ...prev, bio: e.target.value }))}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            placeholder="Tell students about your teaching experience and specialization..."
          />
        </div>
      </div>

      {/* Professional Details */}
      <div className="bg-white rounded-xl p-6 shadow-sm border">
        <h4 className="text-lg font-semibold text-gray-900 mb-6">Professional Details</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Experience</label>
            <input
              type="text"
              value={profileSettings.experience}
              onChange={(e) => setProfileSettings(prev => ({ ...prev, experience: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Qualification</label>
            <input
              type="text"
              value={profileSettings.qualification}
              onChange={(e) => setProfileSettings(prev => ({ ...prev, qualification: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        
        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Teaching Subjects</label>
          <div className="flex flex-wrap gap-2">
            {['Physics', 'Chemistry', 'Mathematics', 'Biology', 'Computer Science', 'English', 'History'].map((subject) => (
              <label key={subject} className="flex items-center space-x-2 px-3 py-2 bg-gray-50 rounded-lg hover:bg-gray-100">
                <input
                  type="checkbox"
                  checked={profileSettings.subjects.includes(subject)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setProfileSettings(prev => ({ ...prev, subjects: [...prev.subjects, subject] }));
                    } else {
                      setProfileSettings(prev => ({ ...prev, subjects: prev.subjects.filter(s => s !== subject) }));
                    }
                  }}
                  className="rounded"
                />
                <span className="text-sm">{subject}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Teaching Classes</label>
          <div className="flex flex-wrap gap-2">
            {profileSettings.classes.map((cls, index) => (
              <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                {cls}
              </span>
            ))}
          </div>
        </div>

        {/* Instructor Stats */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-green-50 rounded-lg text-center">
            <p className="text-2xl font-bold text-green-600">{profileSettings.totalStudents}</p>
            <p className="text-sm text-gray-600">Total Students</p>
          </div>
          <div className="p-4 bg-yellow-50 rounded-lg text-center">
            <p className="text-2xl font-bold text-yellow-600">{profileSettings.rating.toFixed(1)}</p>
            <p className="text-sm text-gray-600">Rating</p>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg text-center">
            <p className="text-2xl font-bold text-purple-600">{profileSettings.totalReviews}</p>
            <p className="text-sm text-gray-600">Reviews</p>
          </div>
        </div>

        {/* Status Badges */}
        <div className="mt-6 flex gap-3">
          <span className={`px-3 py-1 rounded-full text-sm ${profileSettings.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {profileSettings.isActive ? '● Active' : '● Inactive'}
          </span>
          <span className={`px-3 py-1 rounded-full text-sm ${profileSettings.isVerified ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
            {profileSettings.isVerified ? '✓ Verified' : '⊗ Unverified'}
          </span>
          <span className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm">
            ID: {profileSettings.instructorId}
          </span>
        </div>
      </div>
    </div>
  );

  const renderNotificationSettings = () => (
    <div className="space-y-8">
      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Notification Preferences</h3>
        <p className="text-gray-600 mb-6">Choose how you want to be notified about important events</p>
      </div>

      {/* Email Notifications */}
      <div className="bg-white rounded-xl p-6 shadow-sm border">
        <div className="flex items-center space-x-3 mb-6">
          <Mail className="w-6 h-6 text-blue-600" />
          <h4 className="text-lg font-semibold text-gray-900">Email Notifications</h4>
        </div>
        <div className="space-y-4">
          {Object.entries(notificationSettings.emailNotifications).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">
                  {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                </p>
                <p className="text-sm text-gray-500">
                  {key === 'newStudentEnrollment' && 'When a new student enrolls in your courses'}
                  {key === 'assignmentSubmission' && 'When students submit assignments'}
                  {key === 'quizCompletion' && 'When students complete quizzes'}
                  {key === 'messageReceived' && 'When you receive messages from students'}
                  {key === 'systemUpdates' && 'Platform updates and new features'}
                  {key === 'weeklyReport' && 'Weekly summary of your teaching activity'}
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={value}
                  onChange={(e) => setNotificationSettings(prev => ({
                    ...prev,
                    emailNotifications: { ...prev.emailNotifications, [key]: e.target.checked }
                  }))}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Push Notifications */}
      <div className="bg-white rounded-xl p-6 shadow-sm border">
        <div className="flex items-center space-x-3 mb-6">
          <Bell className="w-6 h-6 text-green-600" />
          <h4 className="text-lg font-semibold text-gray-900">Push Notifications</h4>
        </div>
        <div className="space-y-4">
          {Object.entries(notificationSettings.pushNotifications).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">
                  {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                </p>
                <p className="text-sm text-gray-500">
                  {key === 'newMessage' && 'Instant alerts for new messages'}
                  {key === 'studentQuestion' && 'When students ask questions'}
                  {key === 'scheduleReminder' && 'Reminders for scheduled classes'}
                  {key === 'achievementUnlocked' && 'When students achieve milestones'}
                  {key === 'systemAlert' && 'Important system notifications'}
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={value}
                  onChange={(e) => setNotificationSettings(prev => ({
                    ...prev,
                    pushNotifications: { ...prev.pushNotifications, [key]: e.target.checked }
                  }))}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
              </label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderSecuritySettings = () => (
    <div className="space-y-8">
      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Privacy & Security</h3>
        <p className="text-gray-600 mb-6">Manage your account security and privacy preferences</p>
      </div>

      {/* Account Security */}
      <div className="bg-white rounded-xl p-6 shadow-sm border">
        <div className="flex items-center space-x-3 mb-6">
          <Shield className="w-6 h-6 text-red-600" />
          <h4 className="text-lg font-semibold text-gray-900">Account Security</h4>
        </div>
        
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">Two-Factor Authentication</p>
              <p className="text-sm text-gray-500">Add an extra layer of security to your account</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={securitySettings.twoFactorAuth}
                onChange={(e) => setSecuritySettings(prev => ({ ...prev, twoFactorAuth: e.target.checked }))}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
            </label>
          </div>

          <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
            <div className="flex items-center space-x-3">
              <AlertCircle className="w-5 h-5 text-yellow-600" />
              <div>
                <p className="font-medium text-yellow-800">Password Security</p>
                <p className="text-sm text-yellow-700">
                  Last changed: {securitySettings.passwordLastChanged}
                </p>
              </div>
            </div>
            <button className="mt-3 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 text-sm">
              Change Password
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Session Timeout</label>
            <select
              value={securitySettings.sessionTimeout}
              onChange={(e) => setSecuritySettings(prev => ({ ...prev, sessionTimeout: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
            >
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
              <option value="60">1 hour</option>
              <option value="240">4 hours</option>
              <option value="never">Never</option>
            </select>
            <p className="text-sm text-gray-500 mt-1">Automatically log out after period of inactivity</p>
          </div>
        </div>
      </div>

      {/* Privacy Controls */}
      <div className="bg-white rounded-xl p-6 shadow-sm border">
        <div className="flex items-center space-x-3 mb-6">
          <Eye className="w-6 h-6 text-purple-600" />
          <h4 className="text-lg font-semibold text-gray-900">Privacy Controls</h4>
        </div>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Profile Visibility</label>
            <select
              value={securitySettings.profileVisibility}
              onChange={(e) => setSecuritySettings(prev => ({ ...prev, profileVisibility: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            >
              <option value="public">Public - Anyone can see your profile</option>
              <option value="students">Students Only - Only enrolled students</option>
              <option value="private">Private - Only you can see your profile</option>
            </select>
          </div>

          <div className="space-y-4">
            {[
              { key: 'showProfileToStudents', label: 'Show Profile to Students', desc: 'Allow students to view your profile information' },
              { key: 'showContactInfo', label: 'Show Contact Information', desc: 'Display email and phone number on profile' },
              { key: 'allowDirectMessages', label: 'Allow Direct Messages', desc: 'Students can send you direct messages' },
              { key: 'dataSharing', label: 'Data Sharing', desc: 'Share anonymized usage data for platform improvement' },
              { key: 'activityTracking', label: 'Activity Tracking', desc: 'Track your activity for analytics and insights' },
              { key: 'loginAlerts', label: 'Login Alerts', desc: 'Get notified when someone logs into your account' }
            ].map(({ key, label, desc }) => (
              <div key={key} className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">{label}</p>
                  <p className="text-sm text-gray-500">{desc}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={securitySettings[key]}
                    onChange={(e) => setSecuritySettings(prev => ({ ...prev, [key]: e.target.checked }))}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderAppearanceSettings = () => (
    <div className="space-y-8">
      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Appearance & Display</h3>
        <p className="text-gray-600 mb-6">Customize the look and feel of your dashboard</p>
      </div>

      {/* Theme Settings */}
      <div className="bg-white rounded-xl p-6 shadow-sm border">
        <div className="flex items-center space-x-3 mb-6">
          <Palette className="w-6 h-6 text-indigo-600" />
          <h4 className="text-lg font-semibold text-gray-900">Theme & Colors</h4>
        </div>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Theme</label>
            <div className="grid grid-cols-3 gap-4">
              {[
                { value: 'light', label: 'Light', icon: Sun },
                { value: 'dark', label: 'Dark', icon: Moon },
                { value: 'auto', label: 'Auto', icon: Monitor }
              ].map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  onClick={() => setAppearanceSettings(prev => ({ ...prev, theme: value }))}
                  className={`p-4 border-2 rounded-xl flex flex-col items-center space-y-2 transition-all ${
                    appearanceSettings.theme === value 
                      ? 'border-indigo-500 bg-indigo-50' 
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <Icon className="w-6 h-6" />
                  <span className="text-sm font-medium">{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Primary Color</label>
            <div className="grid grid-cols-6 gap-3">
              {[
                { value: 'blue', color: 'bg-blue-600' },
                { value: 'indigo', color: 'bg-indigo-600' },
                { value: 'purple', color: 'bg-purple-600' },
                { value: 'green', color: 'bg-green-600' },
                { value: 'red', color: 'bg-red-600' },
                { value: 'orange', color: 'bg-orange-600' }
              ].map(({ value, color }) => (
                <button
                  key={value}
                  onClick={() => setAppearanceSettings(prev => ({ ...prev, primaryColor: value }))}
                  className={`w-12 h-12 rounded-xl ${color} relative ${
                    appearanceSettings.primaryColor === value 
                      ? 'ring-4 ring-gray-300' 
                      : ''
                  }`}
                >
                  {appearanceSettings.primaryColor === value && (
                    <CheckCircle className="w-6 h-6 text-white absolute inset-0 m-auto" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Display Settings */}
      <div className="bg-white rounded-xl p-6 shadow-sm border">
        <div className="flex items-center space-x-3 mb-6">
          <Monitor className="w-6 h-6 text-green-600" />
          <h4 className="text-lg font-semibold text-gray-900">Display Settings</h4>
        </div>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Font Size</label>
            <select
              value={appearanceSettings.fontSize}
              onChange={(e) => setAppearanceSettings(prev => ({ ...prev, fontSize: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            >
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
              <option value="extra-large">Extra Large</option>
            </select>
          </div>

          <div className="space-y-4">
            {[
              { key: 'sidebarCollapsed', label: 'Collapsed Sidebar', desc: 'Keep sidebar minimized by default' },
              { key: 'compactMode', label: 'Compact Mode', desc: 'Use smaller spacing and elements' },
              { key: 'animationsEnabled', label: 'Animations', desc: 'Enable smooth transitions and animations' }
            ].map(({ key, label, desc }) => (
              <div key={key} className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">{label}</p>
                  <p className="text-sm text-gray-500">{desc}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={appearanceSettings[key]}
                    onChange={(e) => setAppearanceSettings(prev => ({ ...prev, [key]: e.target.checked }))}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Localization */}
      <div className="bg-white rounded-xl p-6 shadow-sm border">
        <div className="flex items-center space-x-3 mb-6">
          <Globe className="w-6 h-6 text-blue-600" />
          <h4 className="text-lg font-semibold text-gray-900">Localization</h4>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Language</label>
            <select
              value={appearanceSettings.language}
              onChange={(e) => setAppearanceSettings(prev => ({ ...prev, language: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="bn">বাংলা (Bengali)</option>
              <option value="te">తెలుగు (Telugu)</option>
              <option value="ta">தமிழ் (Tamil)</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date Format</label>
            <select
              value={appearanceSettings.dateFormat}
              onChange={(e) => setAppearanceSettings(prev => ({ ...prev, dateFormat: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Time Format</label>
            <select
              value={appearanceSettings.timeFormat}
              onChange={(e) => setAppearanceSettings(prev => ({ ...prev, timeFormat: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="12h">12-hour (AM/PM)</option>
              <option value="24h">24-hour</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Number Format</label>
            <select
              value={appearanceSettings.numberFormat}
              onChange={(e) => setAppearanceSettings(prev => ({ ...prev, numberFormat: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="indian">Indian (1,23,456)</option>
              <option value="international">International (123,456)</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );

  const renderTeachingSettings = () => (
    <div className="space-y-8">
      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Teaching Preferences</h3>
        <p className="text-gray-600 mb-6">Configure default settings for your courses and assessments</p>
      </div>

      {/* Quiz & Assessment Settings */}
      <div className="bg-white rounded-xl p-6 shadow-sm border">
        <div className="flex items-center space-x-3 mb-6">
          <FileText className="w-6 h-6 text-purple-600" />
          <h4 className="text-lg font-semibold text-gray-900">Quiz & Assessment Settings</h4>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Default Quiz Duration (minutes)</label>
            <input
              type="number"
              value={teachingSettings.defaultQuizDuration}
              onChange={(e) => setTeachingSettings(prev => ({ ...prev, defaultQuizDuration: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Max Retake Attempts</label>
            <select
              value={teachingSettings.maxRetakeAttempts}
              onChange={(e) => setTeachingSettings(prev => ({ ...prev, maxRetakeAttempts: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            >
              <option value="1">1 attempt</option>
              <option value="2">2 attempts</option>
              <option value="3">3 attempts</option>
              <option value="unlimited">Unlimited</option>
            </select>
          </div>
          
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Show Correct Answers</label>
            <select
              value={teachingSettings.showCorrectAnswers}
              onChange={(e) => setTeachingSettings(prev => ({ ...prev, showCorrectAnswers: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            >
              <option value="immediately">Immediately after each question</option>
              <option value="after_completion">After quiz completion</option>
              <option value="never">Never show answers</option>
              <option value="after_deadline">After deadline</option>
            </select>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {[
            { key: 'autoGradeQuizzes', label: 'Auto-Grade Quizzes', desc: 'Automatically grade objective questions' },
            { key: 'allowLateSubmissions', label: 'Allow Late Submissions', desc: 'Students can submit after deadline' },
            { key: 'notifyOnCompletion', label: 'Notify on Completion', desc: 'Get notified when students complete quizzes' }
          ].map(({ key, label, desc }) => (
            <div key={key} className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">{label}</p>
                <p className="text-sm text-gray-500">{desc}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={teachingSettings[key]}
                  onChange={(e) => setTeachingSettings(prev => ({ ...prev, [key]: e.target.checked }))}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Video Settings */}
      <div className="bg-white rounded-xl p-6 shadow-sm border">
        <div className="flex items-center space-x-3 mb-6">
          <Monitor className="w-6 h-6 text-red-600" />
          <h4 className="text-lg font-semibold text-gray-900">Video Settings</h4>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Default Video Quality</label>
            <select
              value={teachingSettings.defaultVideoQuality}
              onChange={(e) => setTeachingSettings(prev => ({ ...prev, defaultVideoQuality: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
            >
              <option value="auto">Auto (Best for connection)</option>
              <option value="1080p">1080p (Full HD)</option>
              <option value="720p">720p (HD)</option>
              <option value="480p">480p (SD)</option>
            </select>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {[
            { key: 'requireVideoCompletion', label: 'Require Video Completion', desc: 'Students must watch entire video to proceed' },
            { key: 'autoPlayNext', label: 'Auto-Play Next Video', desc: 'Automatically play next video in sequence' },
            { key: 'showProgress', label: 'Show Progress Bar', desc: 'Display video progress to students' }
          ].map(({ key, label, desc }) => (
            <div key={key} className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">{label}</p>
                <p className="text-sm text-gray-500">{desc}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={teachingSettings[key]}
                  onChange={(e) => setTeachingSettings(prev => ({ ...prev, [key]: e.target.checked }))}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Discussion Settings */}
      <div className="bg-white rounded-xl p-6 shadow-sm border">
        <div className="flex items-center space-x-3 mb-6">
          <MessageSquare className="w-6 h-6 text-green-600" />
          <h4 className="text-lg font-semibold text-gray-900">Discussion Settings</h4>
        </div>
        
        <div className="space-y-4">
          {[
            { key: 'enableDiscussions', label: 'Enable Discussions', desc: 'Allow students to comment and discuss' },
            { key: 'moderateComments', label: 'Moderate Comments', desc: 'Review comments before they are published' }
          ].map(({ key, label, desc }) => (
            <div key={key} className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">{label}</p>
                <p className="text-sm text-gray-500">{desc}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={teachingSettings[key]}
                  onChange={(e) => setTeachingSettings(prev => ({ ...prev, [key]: e.target.checked }))}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
              </label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderDataSettings = () => (
    <div className="space-y-8">
      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Data & Storage</h3>
        <p className="text-gray-600 mb-6">Manage your data, backups, and storage preferences</p>
      </div>

      {/* Storage Usage */}
      <div className="bg-white rounded-xl p-6 shadow-sm border">
        <div className="flex items-center space-x-3 mb-6">
          <Database className="w-6 h-6 text-indigo-600" />
          <h4 className="text-lg font-semibold text-gray-900">Storage Usage</h4>
        </div>
        
        <div className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700">Used Storage</span>
              <span className="text-sm text-gray-500">
                {dataSettings.storageUsed} of {dataSettings.storageLimit}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div className="bg-indigo-600 h-3 rounded-full" style={{ width: '23%' }}></div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-2xl font-bold text-blue-600">45</p>
              <p className="text-sm text-gray-600">Videos</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <p className="text-2xl font-bold text-green-600">123</p>
              <p className="text-sm text-gray-600">Documents</p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <p className="text-2xl font-bold text-purple-600">67</p>
              <p className="text-sm text-gray-600">Quizzes</p>
            </div>
          </div>

          <div className="flex space-x-4">
            <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
              Upgrade Storage
            </button>
            <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
              Manage Files
            </button>
          </div>
        </div>
      </div>

      {/* Backup Settings */}
      <div className="bg-white rounded-xl p-6 shadow-sm border">
        <div className="flex items-center space-x-3 mb-6">
          <Cloud className="w-6 h-6 text-blue-600" />
          <h4 className="text-lg font-semibold text-gray-900">Backup & Sync</h4>
        </div>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Backup Frequency</label>
            <select
              value={dataSettings.backupFrequency}
              onChange={(e) => setDataSettings(prev => ({ ...prev, backupFrequency: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="manual">Manual only</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Data Retention</label>
            <select
              value={dataSettings.dataRetention}
              onChange={(e) => setDataSettings(prev => ({ ...prev, dataRetention: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="6months">6 months</option>
              <option value="1year">1 year</option>
              <option value="2years">2 years</option>
              <option value="forever">Forever</option>
            </select>
          </div>

          <div className="space-y-4">
            {[
              { key: 'autoBackup', label: 'Automatic Backup', desc: 'Automatically backup your data' },
              { key: 'cloudSync', label: 'Cloud Sync', desc: 'Sync data across devices' },
              { key: 'offlineMode', label: 'Offline Mode', desc: 'Allow offline access to downloaded content' }
            ].map(({ key, label, desc }) => (
              <div key={key} className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">{label}</p>
                  <p className="text-sm text-gray-500">{desc}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dataSettings[key]}
                    onChange={(e) => setDataSettings(prev => ({ ...prev, [key]: e.target.checked }))}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
            ))}
          </div>

          <div className="p-4 bg-green-50 rounded-lg border border-green-200">
            <div className="flex items-center space-x-3">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <div>
                <p className="font-medium text-green-800">Last Backup</p>
                <p className="text-sm text-green-700">Yesterday at 3:00 AM - All data backed up successfully</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Data Export */}
      <div className="bg-white rounded-xl p-6 shadow-sm border">
        <div className="flex items-center space-x-3 mb-6">
          <Download className="w-6 h-6 text-orange-600" />
          <h4 className="text-lg font-semibold text-gray-900">Data Export</h4>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Export Format</label>
            <select
              value={dataSettings.exportFormat}
              onChange={(e) => setDataSettings(prev => ({ ...prev, exportFormat: e.target.value }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            >
              <option value="pdf">PDF</option>
              <option value="excel">Excel (.xlsx)</option>
              <option value="csv">CSV</option>
              <option value="json">JSON</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button className="px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 flex items-center justify-center space-x-2">
              <Download className="w-4 h-4" />
              <span>Export All Data</span>
            </button>
            <button className="px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center justify-center space-x-2">
              <FileText className="w-4 h-4" />
              <span>Export Reports</span>
            </button>
          </div>

          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-start space-x-3">
              <Info className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <p className="font-medium text-blue-800">Data Export Information</p>
                <p className="text-sm text-blue-700 mt-1">
                  Your exported data will include student progress, quiz results, and course analytics. 
                  Large exports may take some time to process and will be sent to your email.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeSection) {
      case 'profile':
        return renderProfileSettings();
      case 'notifications':
        return renderNotificationSettings();
      case 'security':
        return renderSecuritySettings();
      case 'appearance':
        return renderAppearanceSettings();
      case 'teaching':
        return renderTeachingSettings();
      case 'data':
        return renderDataSettings();
      default:
        return renderProfileSettings();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 flex items-center">
            <Settings className="w-8 h-8 mr-3 text-gray-600" />
            Settings
          </h1>
          <p className="text-gray-600">Manage your account preferences and platform settings</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={saveSettings}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <Save className="w-4 h-4" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      {/* Save Notification */}
      {showSaveNotification && (
        <div className="fixed top-4 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 flex items-center space-x-2">
          <CheckCircle className="w-5 h-5" />
          <span>Settings saved successfully!</span>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Settings Navigation */}
        <div className="lg:w-1/4">
          <div className="bg-white rounded-xl shadow-sm border p-2 space-y-1">
            {settingsSections.map((section) => {
              const Icon = section.icon;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all text-left ${
                    activeSection === section.id
                      ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <div className="flex-1">
                    <p className="font-medium">{section.title}</p>
                    <p className="text-xs text-gray-500 hidden lg:block">{section.description}</p>
                  </div>
                  <ChevronRight className="w-4 h-4" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Settings Content */}
        <div className="lg:w-3/4">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}
