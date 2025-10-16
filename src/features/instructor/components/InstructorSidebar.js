'use client'
import { useState } from 'react';
import { 
  Home, Upload, Users, BarChart3, Settings, Menu, X, 
  ChevronLeft, ChevronRight, Video, FileText, Brain,
  MessageSquare, Calendar, Bell, LogOut, User,PanelTop,Book, NotebookPen,BriefcaseBusiness
} from 'lucide-react';

export default function InstructorSidebar({ 
  activeTab, 
  onTabChange, 
  isCollapsed, 
  onToggleCollapse,
  isMobile,
  isOpen,
  onClose,
  user
}) {

  const menuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: Home,
      color: 'blue',
      description: 'Overview & Analytics'
    },
    {
      id: 'videos',
      label: 'Content Management',
      icon: Upload,
      color: 'green',
      description: 'Upload & Manage',
      subItems: [
        { 
          id: 'videos', 
          label: 'Video Courses', 
          icon: Video,
          color: 'red',
          description: 'Upload and manage videos'
        },
        { 
          id: 'notes', 
          label: 'Study Materials', 
          icon: FileText,
          color: 'green',
          description: 'Upload notes and PDFs'
        },
        { 
          id: 'quizzes', 
          label: 'Quiz & Assessments', 
          icon: Brain,
          color: 'purple',
          description: 'Create interactive quizzes'
        },
          { 
          id: 'courses', 
          label: 'Courses & Bundles', 
          icon: Book,
          color: 'pink',
          description: 'Create interactive quizzes'
        }
      ]
    },
    {
      id: 'students',
      label: 'Student Management',
      icon: Users,
      color: 'purple',
      description: 'Track Progress'
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: BarChart3,
      color: 'orange',
      description: 'Performance Metrics'
    },
    {
      id: 'messages',
      label: 'Messages',
      icon: MessageSquare,
      color: 'blue',
      description: 'Student Communications'
    },
     {
      id: 'papers',
      label: 'Papers',
      icon: PanelTop,
      color: 'blue',
      description: 'Student Communications'
    },
     {
      id: 'notices',
      label: 'Notices & Announcements',
      icon: NotebookPen,
      color: 'orange',
      description: 'Classes & Events'
    },
      {
      id: 'jobs',
      label: 'Job Postings',
      icon: BriefcaseBusiness,
      color: 'yellow',
      description: 'Career Opportunities'
    },
     {
      id: 'notifications',
      label: 'Notifications',
      icon: Calendar,
      color: 'indigo',
      description: 'Classes & Events'
    },
    {
      id: 'schedule',
      label: 'Schedule',
      icon: Calendar,
      color: 'indigo',
      description: 'Classes & Events'
    },
     {
      id: 'news',
      label: 'News & Updates',
      icon: Calendar,
      color: 'indigo',
      description: 'Classes & Events'
    },

    {
      id: 'profile',
      label: 'Profile',
      icon: Users,
      color: 'gray',
      description: 'Account & Preferences'
    }
  ];

  const [expandedItems, setExpandedItems] = useState(['content']);

  const toggleExpanded = (itemId) => {
    setExpandedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleItemClick = (itemId, hasSubItems = false) => {
    if (hasSubItems) {
      toggleExpanded(itemId);
      // Also navigate to content page when clicking content management
      onTabChange('content');
    } else {
      onTabChange(itemId);
      if (isMobile) {
        onClose();
      }
    }
  };

  // Check if current tab is a sub-item
  const isSubItemActive = (parentId) => {
    const parent = menuItems.find(item => item.id === parentId);
    if (parent && parent.subItems) {
      return parent.subItems.some(subItem => subItem.id === activeTab);
    }
    return false;
  };

  // Mobile Sidebar
  if (isMobile) {
    return (
      <>
        {/* Mobile Overlay */}
        {isOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-50 lg:hidden"
            onClick={onClose}
          />
        )}
        
        {/* Mobile Sidebar */}
        <div className={`fixed top-0 left-0 h-full w-80 bg-white shadow-2xl transform transition-transform duration-300 z-50 lg:hidden ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
          
          {/* Mobile Header */}
          <div className="flex items-center justify-between p-4 lg:p-6 border-b bg-gradient-to-r from-indigo-600 to-blue-600">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 lg:w-10 lg:h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <User className="w-4 h-4 lg:w-6 lg:h-6 text-white" />
              </div>
              <div>
                <h2 className="text-base lg:text-lg font-bold text-white">Instructor Panel</h2>
                <p className="text-sm text-blue-100">Teaching Dashboard</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 lg:w-6 lg:h-6 text-white" />
            </button>
          </div>
          
          {/* Mobile Navigation */}
          <nav className="flex-1 overflow-y-auto p-3 lg:p-4 max-h-[calc(100vh-140px)]">
            <div className="space-y-1 lg:space-y-2">
              {menuItems.map((item) => (
                <div key={item.id}>
                  <button
                    onClick={() => handleItemClick(item.id, !!item.subItems)}
                    className={`w-full flex items-center justify-between px-3 lg:px-4 py-2.5 lg:py-3 rounded-xl transition-all ${
                      activeTab === item.id || isSubItemActive(item.id)
                        ? `bg-${item.color}-50 text-${item.color}-700 border-l-4 border-${item.color}-700`
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-7 h-7 lg:w-8 lg:h-8 rounded-lg flex items-center justify-center ${
                        activeTab === item.id || isSubItemActive(item.id)
                          ? `bg-${item.color}-100 text-${item.color}-600`
                          : 'bg-gray-100 text-gray-500'
                      }`}>
                        <item.icon className="w-4 h-4 lg:w-5 lg:h-5" />
                      </div>
                      <div className="text-left">
                        <p className="font-medium text-sm lg:text-base">{item.label}</p>
                        {!item.subItems && (
                          <p className="text-xs text-gray-500">{item.description}</p>
                        )}
                      </div>
                    </div>
                    {item.subItems && (
                      <ChevronRight className={`w-4 h-4 transition-transform ${
                        expandedItems.includes(item.id) ? 'rotate-90' : ''
                      }`} />
                    )}
                  </button>
                  
                  {/* Sub Items */}
                  {item.subItems && expandedItems.includes(item.id) && (
                    <div className="ml-6 lg:ml-8 mt-1 lg:mt-2 space-y-1">
                      {item.subItems.map((subItem) => (
                        <button
                          key={subItem.id}
                          onClick={() => handleItemClick(subItem.id)}
                          className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all group ${
                            activeTab === subItem.id
                              ? `bg-${subItem.color}-50 text-${subItem.color}-700 border-l-2 border-${subItem.color}-600`
                              : 'text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                            activeTab === subItem.id
                              ? `bg-${subItem.color}-100 text-${subItem.color}-600`
                              : 'bg-gray-100 text-gray-500 group-hover:bg-gray-200'
                          }`}>
                            <subItem.icon className="w-4 h-4" />
                          </div>
                          <div className="text-left">
                            <p className="text-sm font-medium">{subItem.label}</p>
                            <p className="text-xs text-gray-500">{subItem.description}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </nav>

          {/* Mobile User Info */}
          <div className="p-3 lg:p-4 border-t bg-gray-50">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 lg:w-10 lg:h-10 bg-gradient-to-r from-indigo-500 to-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-bold">{user?.displayName?.[0] || 'I'}</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900 text-sm">{user?.displayName || 'Instructor'}</p>
                  <p className="text-xs text-gray-500">Online</p>
                </div>
              </div>
              <button className="p-2 text-gray-400 hover:text-red-600 transition-colors">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Desktop Fixed Sidebar
  return (
    <div className={`hidden lg:block fixed top-0 left-0 h-full bg-white border-r border-gray-200 shadow-lg transition-all duration-300 z-40 ${
      isCollapsed ? 'w-20' : 'w-72'
    }`}>
      
      {/* Desktop Header */}
      <div className={`flex items-center justify-between p-4 lg:p-6 border-b bg-gradient-to-r from-indigo-600 to-blue-600 ${
        isCollapsed ? 'px-3' : 'px-4 lg:px-6'
      }`}>
        {!isCollapsed && (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 lg:w-10 lg:h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <User className="w-4 h-4 lg:w-6 lg:h-6 text-white" />
            </div>
            <div>
              <h2 className="text-base lg:text-lg font-bold text-white">Instructor Panel</h2>
              <p className="text-sm text-blue-100">Teaching Dashboard</p>
            </div>
          </div>
        )}
        
        <button
          onClick={onToggleCollapse}
          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4 lg:w-5 lg:h-5 text-white" />
          ) : (
            <ChevronLeft className="w-4 h-4 lg:w-5 lg:h-5 text-white" />
          )}
        </button>
      </div>
      
      {/* Desktop Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 lg:p-4 max-h-[calc(100vh-180px)]">
        <div className="space-y-1 lg:space-y-2">
          {menuItems.map((item) => (
            <div key={item.id}>
              <button
                onClick={() => handleItemClick(item.id, !!item.subItems)}
                className={`w-full flex items-center justify-between px-3 lg:px-4 py-2.5 lg:py-3 rounded-xl transition-all group ${
                  activeTab === item.id || isSubItemActive(item.id)
                    ? `bg-${item.color}-50 text-${item.color}-700 shadow-sm`
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
                title={isCollapsed ? item.label : ''}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-7 h-7 lg:w-8 lg:h-8 rounded-lg flex items-center justify-center transition-colors ${
                    activeTab === item.id || isSubItemActive(item.id)
                      ? `bg-${item.color}-100 text-${item.color}-600`
                      : 'bg-gray-100 text-gray-500 group-hover:bg-gray-200'
                  }`}>
                    <item.icon className="w-4 h-4 lg:w-5 lg:h-5" />
                  </div>
                  {!isCollapsed && (
                    <div className="text-left">
                      <p className="font-medium text-sm lg:text-base">{item.label}</p>
                      {!item.subItems && (
                        <p className="text-xs text-gray-500">{item.description}</p>
                      )}
                    </div>
                  )}
                </div>
                {!isCollapsed && item.subItems && (
                  <ChevronRight className={`w-4 h-4 transition-transform ${
                    expandedItems.includes(item.id) ? 'rotate-90' : ''
                  }`} />
                )}
              </button>
              
              {/* Sub Items - Only show when not collapsed */}
              {!isCollapsed && item.subItems && expandedItems.includes(item.id) && (
                <div className="ml-6 lg:ml-8 mt-1 lg:mt-2 space-y-1">
                  {item.subItems.map((subItem) => (
                    <button
                      key={subItem.id}
                      onClick={() => handleItemClick(subItem.id)}
                      className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all group ${
                        activeTab === subItem.id
                          ? `bg-${subItem.color}-50 text-${subItem.color}-700 border-l-2 border-${subItem.color}-600 shadow-sm`
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                        activeTab === subItem.id
                          ? `bg-${subItem.color}-100 text-${subItem.color}-600`
                          : 'bg-gray-100 text-gray-500 group-hover:bg-gray-200'
                      }`}>
                        <subItem.icon className="w-4 h-4" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-medium">{subItem.label}</p>
                        <p className="text-xs text-gray-500">{subItem.description}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </nav>

      {/* Desktop User Info */}
      <div className={`p-3 lg:p-4 border-t bg-gray-50 ${isCollapsed ? 'px-2' : 'px-3 lg:px-4'}`}>
        {isCollapsed ? (
          <div className="flex justify-center">
            <div className="w-8 h-8 lg:w-10 lg:h-10 bg-gradient-to-r from-indigo-500 to-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-bold">{user?.displayName?.[0] || 'I'}</span>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 lg:w-10 lg:h-10 bg-gradient-to-r from-indigo-500 to-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-bold">{user?.displayName?.[0] || 'I'}</span>
              </div>
              <div>
                <p className="font-medium text-gray-900 text-sm">{user?.displayName || 'Instructor'}</p>
                <p className="text-xs text-gray-500">Online</p>
              </div>
            </div>
            <button className="p-2 text-gray-400 hover:text-red-600 transition-colors">
              <LogOut className="w-4 h-4 lg:w-5 lg:h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
