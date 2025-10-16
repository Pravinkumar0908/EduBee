'use client'
import { useState, useEffect } from 'react';
import { 
  BarChart3, TrendingUp, TrendingDown, Users, Video, 
  FileText, Brain, Clock, Star, Target, Award,
  Calendar, Activity, Eye, Download, Filter, 
  RefreshCw, ChevronUp, ChevronDown, Play, Pause,
  BookOpen, MessageSquare, CheckCircle, AlertCircle,
  PieChart, LineChart, MapPin, Smartphone, Monitor,
  Globe, ArrowUp, ArrowDown, Minus, Plus, Settings
} from 'lucide-react';

export default function AnalyticsDashboard() {
  const [selectedPeriod, setSelectedPeriod] = useState('7d');
  const [selectedMetric, setSelectedMetric] = useState('overview');
  const [isRealTime, setIsRealTime] = useState(false);

  // Sample Analytics Data
  const analyticsData = {
    overview: {
      totalStudents: { current: 1247, previous: 1156, change: 7.9 },
      activeStudents: { current: 892, previous: 834, change: 7.0 },
      totalCourses: { current: 89, previous: 84, change: 6.0 },
      completionRate: { current: 78.5, previous: 74.2, change: 5.8 },
      avgWatchTime: { current: 45.2, previous: 42.1, change: 7.4 },
      revenue: { current: 125000, previous: 118500, change: 5.5 }
    },
    
    engagement: {
      dailyActiveUsers: [45, 52, 48, 61, 58, 67, 73, 69, 75, 71, 68, 82, 79, 85],
      watchTime: [2.1, 2.3, 2.0, 2.7, 2.5, 2.9, 3.2, 3.0, 3.4, 3.1, 2.9, 3.6, 3.4, 3.8],
      courseCompletion: [65, 68, 71, 69, 74, 72, 78, 75, 79, 82, 80, 84, 87, 85],
      quizScores: [72, 74, 71, 76, 78, 75, 79, 81, 77, 83, 85, 82, 86, 84]
    },
    
    content: {
      topVideos: [
        { title: 'Physics - Newton Laws', views: 2340, duration: '45:30', engagement: 89 },
        { title: 'Math - Quadratic Equations', views: 1890, duration: '38:15', engagement: 85 },
        { title: 'Chemistry - Periodic Table', views: 1675, duration: '52:20', engagement: 92 },
        { title: 'Biology - Cell Division', views: 1432, duration: '41:45', engagement: 87 },
        { title: 'English - Shakespeare', views: 1298, duration: '36:10', engagement: 83 }
      ],
      
      topQuizzes: [
        { title: 'Physics Motion Quiz', attempts: 456, avgScore: 84, difficulty: 'Medium' },
        { title: 'Math Algebra Test', attempts: 389, avgScore: 79, difficulty: 'Hard' },
        { title: 'Chemistry Elements', attempts: 367, avgScore: 88, difficulty: 'Easy' },
        { title: 'Biology Genetics', attempts: 298, avgScore: 82, difficulty: 'Medium' },
        { title: 'English Grammar', attempts: 267, avgScore: 91, difficulty: 'Easy' }
      ],
      
      contentGrowth: [12, 15, 18, 22, 25, 28, 32, 35, 39, 42, 45, 49, 52, 56]
    },
    
    demographics: {
      ageGroups: [
        { group: '13-15', students: 289, percentage: 23.2 },
        { group: '15-17', students: 456, percentage: 36.6 },
        { group: '17-19', students: 502, percentage: 40.2 }
      ],
      
      classDistribution: [
        { class: '9th Grade', students: 198, color: 'bg-blue-500' },
        { class: '10th Grade', students: 267, color: 'bg-green-500' },
        { class: '11th Grade', students: 334, color: 'bg-purple-500' },
        { class: '12th Grade', students: 448, color: 'bg-orange-500' }
      ],
      
      geography: [
        { state: 'Maharashtra', students: 278, percentage: 22.3 },
        { state: 'Gujarat', students: 234, percentage: 18.8 },
        { state: 'Karnataka', students: 189, percentage: 15.2 },
        { state: 'Delhi', students: 167, percentage: 13.4 },
        { state: 'Rajasthan', students: 145, percentage: 11.6 },
        { state: 'Others', students: 234, percentage: 18.7 }
      ],
      
      devices: [
        { type: 'Mobile', users: 687, percentage: 55.1, icon: Smartphone },
        { type: 'Desktop', users: 398, percentage: 31.9, icon: Monitor },
        { type: 'Tablet', users: 162, percentage: 13.0, icon: Globe }
      ]
    }
  };

  // Real-time update simulation
  useEffect(() => {
    let interval;
    if (isRealTime) {
      interval = setInterval(() => {
        // Simulate real-time data updates
        console.log('Real-time update');
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [isRealTime]);

  // Helper function to determine trend color
  const getTrendColor = (change) => {
    if (change > 0) return 'text-green-600';
    if (change < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  // Helper function to determine trend icon
  const getTrendIcon = (change) => {
    if (change > 0) return ArrowUp;
    if (change < 0) return ArrowDown;
    return Minus;
  };

  const MetricCard = ({ title, value, change, prefix = '', suffix = '', icon: Icon, color = 'blue' }) => {
    const TrendIcon = getTrendIcon(change);
    const trendColor = getTrendColor(change);
    
    return (
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-lg transition-all group">
        <div className="flex items-center justify-between mb-4">
          <div className={`w-12 h-12 bg-${color}-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
            <Icon className={`w-6 h-6 text-${color}-600`} />
          </div>
          <div className={`flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-medium ${trendColor} bg-opacity-10`}>
            <TrendIcon className="w-4 h-4" />
            <span>{Math.abs(change).toFixed(1)}%</span>
          </div>
        </div>
        <div>
          <p className="text-3xl font-bold text-gray-900 mb-1">
            {prefix}{typeof value === 'number' ? value.toLocaleString() : value}{suffix}
          </p>
          <p className="text-sm text-gray-600">{title}</p>
        </div>
      </div>
    );
  };

  const SimpleChart = ({ data, color = 'blue', height = 40 }) => {
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min;
    
    return (
      <div className="flex items-end space-x-1" style={{ height: `${height}px` }}>
        {data.map((value, index) => {
          const heightPercent = range > 0 ? ((value - min) / range) * 100 : 50;
          return (
            <div
              key={index}
              className={`bg-${color}-500 rounded-sm flex-1 transition-all hover:bg-${color}-600`}
              style={{ height: `${Math.max(heightPercent, 5)}%` }}
              title={`${value}`}
            />
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 flex items-center space-x-3">
            <BarChart3 className="w-8 h-8 text-indigo-600" />
            <span>Advanced Analytics</span>
          </h1>
          <p className="text-gray-600">Comprehensive insights into your teaching performance</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 bg-white rounded-lg border p-1">
            {['24h', '7d', '30d', '90d'].map((period) => (
              <button
                key={period}
                onClick={() => setSelectedPeriod(period)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                  selectedPeriod === period
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {period}
              </button>
            ))}
          </div>
          
          <button
            onClick={() => setIsRealTime(!isRealTime)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
              isRealTime
                ? 'bg-green-600 text-white'
                : 'bg-white text-gray-600 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            {isRealTime ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isRealTime ? 'Live' : 'Paused'}</span>
          </button>
          
          <button className="flex items-center space-x-2 px-4 py-2 bg-white text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Key Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        <MetricCard
          title="Total Students"
          value={analyticsData.overview.totalStudents.current}
          change={analyticsData.overview.totalStudents.change}
          icon={Users}
          color="blue"
        />
        <MetricCard
          title="Active Students"
          value={analyticsData.overview.activeStudents.current}
          change={analyticsData.overview.activeStudents.change}
          icon={Activity}
          color="green"
        />
        <MetricCard
          title="Total Courses"
          value={analyticsData.overview.totalCourses.current}
          change={analyticsData.overview.totalCourses.change}
          icon={BookOpen}
          color="purple"
        />
        <MetricCard
          title="Completion Rate"
          value={analyticsData.overview.completionRate.current}
          change={analyticsData.overview.completionRate.change}
          suffix="%"
          icon={Target}
          color="orange"
        />
        <MetricCard
          title="Avg Watch Time"
          value={analyticsData.overview.avgWatchTime.current}
          change={analyticsData.overview.avgWatchTime.change}
          suffix=" min"
          icon={Clock}
          color="indigo"
        />
        <MetricCard
          title="Revenue"
          value={analyticsData.overview.revenue.current}
          change={analyticsData.overview.revenue.change}
          prefix="₹"
          icon={TrendingUp}
          color="emerald"
        />
      </div>

      {/* Engagement Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Daily Active Users</h3>
              <p className="text-sm text-gray-600">Student engagement over time</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-blue-600">
                {analyticsData.engagement.dailyActiveUsers[analyticsData.engagement.dailyActiveUsers.length - 1]}%
              </p>
              <p className="text-sm text-green-600 flex items-center">
                <TrendingUp className="w-4 h-4 mr-1" />
                +12.5% vs yesterday
              </p>
            </div>
          </div>
          <SimpleChart data={analyticsData.engagement.dailyActiveUsers} color="blue" height={60} />
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Average Watch Time</h3>
              <p className="text-sm text-gray-600">Hours per student per day</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-green-600">
                {analyticsData.engagement.watchTime[analyticsData.engagement.watchTime.length - 1]}h
              </p>
              <p className="text-sm text-green-600 flex items-center">
                <TrendingUp className="w-4 h-4 mr-1" />
                +8.3% vs yesterday
              </p>
            </div>
          </div>
          <SimpleChart data={analyticsData.engagement.watchTime} color="green" height={60} />
        </div>
      </div>

      {/* Content Performance */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Top Performing Videos */}
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Top Videos</h3>
            <Video className="w-5 h-5 text-red-500" />
          </div>
          <div className="space-y-4">
            {analyticsData.content.topVideos.slice(0, 5).map((video, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 text-sm">{video.title}</h4>
                  <div className="flex items-center space-x-3 mt-1 text-xs text-gray-600">
                    <div className="flex items-center space-x-1">
                      <Eye className="w-3 h-3" />
                      <span>{video.views.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span>{video.duration}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`w-12 h-2 bg-gray-200 rounded-full overflow-hidden`}>
                    <div 
                      className="h-full bg-red-500 rounded-full"
                      style={{ width: `${video.engagement}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-600 mt-1">{video.engagement}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Performing Quizzes */}
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Top Quizzes</h3>
            <Brain className="w-5 h-5 text-purple-500" />
          </div>
          <div className="space-y-4">
            {analyticsData.content.topQuizzes.slice(0, 5).map((quiz, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 text-sm">{quiz.title}</h4>
                  <div className="flex items-center space-x-3 mt-1 text-xs text-gray-600">
                    <span>{quiz.attempts} attempts</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs ${
                      quiz.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
                      quiz.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {quiz.difficulty}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-purple-600">{quiz.avgScore}%</p>
                  <p className="text-xs text-gray-500">avg score</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Content Growth */}
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Content Growth</h3>
              <p className="text-sm text-gray-600">New content added over time</p>
            </div>
            <FileText className="w-5 h-5 text-blue-500" />
          </div>
          <div className="mb-4">
            <SimpleChart data={analyticsData.content.contentGrowth} color="blue" height={80} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <p className="text-2xl font-bold text-blue-600">89</p>
              <p className="text-xs text-gray-600">Total Videos</p>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <p className="text-2xl font-bold text-green-600">156</p>
              <p className="text-xs text-gray-600">Study Materials</p>
            </div>
          </div>
        </div>
      </div>

      {/* Demographics & Geography */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        
        {/* Student Demographics */}
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Student Demographics</h3>
          
          {/* Age Distribution */}
          <div className="mb-6">
            <h4 className="font-medium text-gray-700 mb-3">Age Groups</h4>
            <div className="space-y-3">
              {analyticsData.demographics.ageGroups.map((group, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{group.group} years</span>
                  <div className="flex items-center space-x-3">
                    <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-indigo-500 rounded-full"
                        style={{ width: `${group.percentage}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-900 w-12">
                      {group.students}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Class Distribution */}
          <div className="mb-6">
            <h4 className="font-medium text-gray-700 mb-3">Class Distribution</h4>
            <div className="grid grid-cols-2 gap-3">
              {analyticsData.demographics.classDistribution.map((item, index) => (
                <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className={`w-4 h-4 ${item.color} rounded-full`}></div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{item.class}</p>
                    <p className="text-xs text-gray-600">{item.students} students</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Device Usage */}
          <div>
            <h4 className="font-medium text-gray-700 mb-3">Device Usage</h4>
            <div className="space-y-3">
              {analyticsData.demographics.devices.map((device, index) => {
                const Icon = device.icon;
                return (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Icon className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-600">{device.type}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-500 rounded-full"
                          style={{ width: `${device.percentage}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-gray-900 w-12">
                        {device.users}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Geographic Distribution */}
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Geographic Distribution</h3>
            <MapPin className="w-5 h-5 text-blue-500" />
          </div>
          
          <div className="space-y-4">
            {analyticsData.demographics.geography.map((location, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    index === 0 ? 'bg-blue-500' :
                    index === 1 ? 'bg-green-500' :
                    index === 2 ? 'bg-purple-500' :
                    index === 3 ? 'bg-orange-500' :
                    index === 4 ? 'bg-red-500' : 'bg-gray-500'
                  }`}></div>
                  <span className="font-medium text-gray-900">{location.state}</span>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${
                        index === 0 ? 'bg-blue-500' :
                        index === 1 ? 'bg-green-500' :
                        index === 2 ? 'bg-purple-500' :
                        index === 3 ? 'bg-orange-500' :
                        index === 4 ? 'bg-red-500' : 'bg-gray-500'
                      }`}
                      style={{ width: `${location.percentage}%` }}
                    />
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">{location.students}</p>
                    <p className="text-xs text-gray-600">{location.percentage}%</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-blue-900">Total Coverage</p>
                <p className="text-sm text-blue-700">Active across 15+ states</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-blue-600">
                  {analyticsData.demographics.geography.reduce((sum, loc) => sum + loc.students, 0)}
                </p>
                <p className="text-sm text-blue-600">students</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Insights */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-8 text-white">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Key Insights */}
          <div>
            <h3 className="text-xl font-bold mb-4">📊 Key Insights</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-5 h-5 text-green-400" />
                <span className="text-sm">Student engagement up 15% this month</span>
              </div>
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-5 h-5 text-green-400" />
                <span className="text-sm">Physics videos perform 23% better</span>
              </div>
              <div className="flex items-center space-x-3">
                <AlertCircle className="w-5 h-5 text-yellow-400" />
                <span className="text-sm">Math completion rate needs attention</span>
              </div>
            </div>
          </div>

          {/* Growth Metrics */}
          <div>
            <h3 className="text-xl font-bold mb-4">📈 Growth Metrics</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Monthly Growth</span>
                  <span>+12.5%</span>
                </div>
                <div className="w-full bg-white/20 rounded-full h-2">
                  <div className="bg-white h-2 rounded-full" style={{ width: '75%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Content Engagement</span>
                  <span>+8.7%</span>
                </div>
                <div className="w-full bg-white/20 rounded-full h-2">
                  <div className="bg-white h-2 rounded-full" style={{ width: '65%' }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Items */}
          <div>
            <h3 className="text-xl font-bold mb-4">🎯 Action Items</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <Plus className="w-5 h-5 text-blue-400" />
                <span className="text-sm">Create more interactive quizzes</span>
              </div>
              <div className="flex items-center space-x-3">
                <Plus className="w-5 h-5 text-blue-400" />
                <span className="text-sm">Focus on mobile optimization</span>
              </div>
              <div className="flex items-center space-x-3">
                <Plus className="w-5 h-5 text-blue-400" />
                <span className="text-sm">Expand chemistry content</span>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
