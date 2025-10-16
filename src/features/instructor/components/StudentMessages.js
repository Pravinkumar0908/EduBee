'use client'
import { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, Send, Search, Phone, Video, MoreVertical,
  Paperclip, Smile, Image, Mic, Users, Star, Archive,
  Trash2, Forward, Reply, Edit, Check, CheckCheck,
  Clock, AlertCircle, Info, Settings, Filter, Plus,
  X, ChevronDown, ChevronUp, Bell, BellOff, Pin,
  Camera, FileText, Download, Eye, Play, Pause
} from 'lucide-react';


export default function StudentMessages() {
  const [selectedChat, setSelectedChat] = useState(null);
  const [messageText, setMessageText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [filterType, setFilterType] = useState('all');
  const [isTyping, setIsTyping] = useState(false);
  const [showBanner, setShowBanner] = useState(true);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);


  // Sample conversations data
  const [conversations, setConversations] = useState([
    {
      id: 1,
      studentName: 'Rahul Sharma',
      studentClass: '10th Grade',
      avatar: null,
      lastMessage: 'Thank you for the Physics explanation! It was very helpful.',
      lastMessageTime: '2 min ago',
      unreadCount: 0,
      isOnline: true,
      isPinned: true,
      messages: [
        {
          id: 1,
          sender: 'student',
          message: 'Hi Sir, I have a doubt in Physics Chapter 8 - Motion',
          timestamp: '10:30 AM',
          status: 'read',
          type: 'text'
        },
        {
          id: 2,
          sender: 'instructor',
          message: 'Sure Rahul! What specifically are you confused about?',
          timestamp: '10:32 AM',
          status: 'read',
          type: 'text'
        },
        {
          id: 3,
          sender: 'student',
          message: 'I don\'t understand the concept of acceleration and velocity difference',
          timestamp: '10:35 AM',
          status: 'read',
          type: 'text'
        },
        {
          id: 4,
          sender: 'instructor',
          message: 'Great question! Let me explain: Velocity is the rate of change of position, while acceleration is the rate of change of velocity.',
          timestamp: '10:38 AM',
          status: 'read',
          type: 'text'
        },
        {
          id: 5,
          sender: 'instructor',
          message: 'Here is a helpful diagram:',
          timestamp: '10:39 AM',
          status: 'read',
          type: 'text'
        },
        {
          id: 6,
          sender: 'instructor',
          message: 'velocity_acceleration_diagram.png',
          timestamp: '10:39 AM',
          status: 'read',
          type: 'image',
          fileUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=300&h=200&fit=crop'
        },
        {
          id: 7,
          sender: 'student',
          message: 'Thank you for the Physics explanation! It was very helpful.',
          timestamp: '10:45 AM',
          status: 'delivered',
          type: 'text'
        }
      ]
    },
    {
      id: 2,
      studentName: 'Priya Patel',
      studentClass: '9th Grade',
      avatar: null,
      lastMessage: 'Can you check my assignment?',
      lastMessageTime: '5 min ago',
      unreadCount: 2,
      isOnline: true,
      isPinned: false,
      messages: [
        {
          id: 1,
          sender: 'student',
          message: 'Good morning Sir! I have completed my Math assignment.',
          timestamp: '9:15 AM',
          status: 'read',
          type: 'text'
        },
        {
          id: 2,
          sender: 'student',
          message: 'math_assignment_priya.pdf',
          timestamp: '9:16 AM',
          status: 'read',
          type: 'file',
          fileName: 'math_assignment_priya.pdf',
          fileSize: '2.3 MB'
        },
        {
          id: 3,
          sender: 'student',
          message: 'Can you check my assignment?',
          timestamp: '9:20 AM',
          status: 'delivered',
          type: 'text'
        }
      ]
    },
    {
      id: 3,
      studentName: 'Arjun Singh',
      studentClass: '11th Grade',
      avatar: null,
      lastMessage: 'When is the next Chemistry class?',
      lastMessageTime: '1 hour ago',
      unreadCount: 1,
      isOnline: false,
      isPinned: false,
      messages: [
        {
          id: 1,
          sender: 'student',
          message: 'Sir, I missed today Chemistry class due to fever.',
          timestamp: '2:30 PM',
          status: 'read',
          type: 'text'
        },
        {
          id: 2,
          sender: 'instructor',
          message: 'No problem Arjun. Hope you feel better! I will share the class notes with you.',
          timestamp: '2:45 PM',
          status: 'read',
          type: 'text'
        },
        {
          id: 3,
          sender: 'student',
          message: 'Thank you Sir! When is the next Chemistry class?',
          timestamp: '3:15 PM',
          status: 'delivered',
          type: 'text'
        }
      ]
    }
  ]);


  // Filter conversations
  const filteredConversations = conversations.filter(conv => {
    const matchesSearch = conv.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         conv.studentClass.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterType === 'all' || 
                         (filterType === 'unread' && conv.unreadCount > 0) ||
                         (filterType === 'pinned' && conv.isPinned) ||
                         (filterType === 'online' && conv.isOnline);
    
    return matchesSearch && matchesFilter;
  });


  // Auto scroll to bottom when new messages arrive
  useEffect(() => {
    scrollToBottom();
  }, [selectedChat?.messages]);


  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };


  // Send message
  const sendMessage = () => {
    if (messageText.trim() && selectedChat) {
      const newMessage = {
        id: Date.now(),
        sender: 'instructor',
        message: messageText.trim(),
        timestamp: new Date().toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        status: 'sent',
        type: 'text'
      };


      // Update conversations
      setConversations(prev => prev.map(conv => 
        conv.id === selectedChat.id 
          ? {
              ...conv,
              messages: [...conv.messages, newMessage],
              lastMessage: messageText.trim(),
              lastMessageTime: 'now'
            }
          : conv
      ));


      // Update selected chat
      setSelectedChat(prev => ({
        ...prev,
        messages: [...prev.messages, newMessage]
      }));


      setMessageText('');
      setIsTyping(false);
    }
  };


  // Handle file upload
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file && selectedChat) {
      const fileMessage = {
        id: Date.now(),
        sender: 'instructor',
        message: file.name,
        timestamp: new Date().toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        status: 'sent',
        type: file.type.startsWith('image/') ? 'image' : 'file',
        fileName: file.name,
        fileSize: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        fileUrl: file.type.startsWith('image/') ? URL.createObjectURL(file) : null
      };


      // Update conversations
      setConversations(prev => prev.map(conv => 
        conv.id === selectedChat.id 
          ? {
              ...conv,
              messages: [...conv.messages, fileMessage],
              lastMessage: `📎 ${file.name}`,
              lastMessageTime: 'now'
            }
          : conv
      ));


      // Update selected chat
      setSelectedChat(prev => ({
        ...prev,
        messages: [...prev.messages, fileMessage]
      }));
    }
  };


  // Mark as read
  const markAsRead = (conversationId) => {
    setConversations(prev => prev.map(conv => 
      conv.id === conversationId ? { ...conv, unreadCount: 0 } : conv
    ));
  };


  // Toggle pin
  const togglePin = (conversationId) => {
    setConversations(prev => prev.map(conv => 
      conv.id === conversationId ? { ...conv, isPinned: !conv.isPinned } : conv
    ));
  };


  const renderMessage = (message) => {
    const isInstructor = message.sender === 'instructor';
    
    return (
      <div key={message.id} className={`flex ${isInstructor ? 'justify-end' : 'justify-start'} mb-4`}>
        <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
          isInstructor 
            ? 'bg-blue-600 text-white' 
            : 'bg-gray-100 text-gray-900'
        }`}>
          
          {message.type === 'text' && (
            <p className="text-sm">{message.message}</p>
          )}
          
          {message.type === 'image' && (
            <div>
              {message.message !== message.fileUrl && (
                <p className="text-sm mb-2">{message.message}</p>
              )}
              <img 
                src={message.fileUrl} 
                alt="Shared image" 
                className="rounded-lg max-w-full h-auto cursor-pointer hover:opacity-90"
                onClick={() => window.open(message.fileUrl, '_blank')}
              />
            </div>
          )}
          
          {message.type === 'file' && (
            <div className="flex items-center space-x-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                isInstructor ? 'bg-blue-500' : 'bg-gray-200'
              }`}>
                <FileText className={`w-5 h-5 ${isInstructor ? 'text-white' : 'text-gray-600'}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{message.fileName}</p>
                <p className={`text-xs ${isInstructor ? 'text-blue-100' : 'text-gray-500'}`}>
                  {message.fileSize}
                </p>
              </div>
              <button className={`p-1 rounded-full hover:bg-opacity-20 hover:bg-gray-600 ${
                isInstructor ? 'text-white' : 'text-gray-600'
              }`}>
                <Download className="w-4 h-4" />
              </button>
            </div>
          )}
          
          <div className="flex items-center justify-between mt-1">
            <span className={`text-xs ${
              isInstructor ? 'text-blue-100' : 'text-gray-500'
            }`}>
              {message.timestamp}
            </span>
            
            {isInstructor && (
              <div className="ml-2">
                {message.status === 'sent' && <Check className="w-3 h-3 text-blue-200" />}
                {message.status === 'delivered' && <CheckCheck className="w-3 h-3 text-blue-200" />}
                {message.status === 'read' && <CheckCheck className="w-3 h-3 text-blue-300" />}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };


  return (
    <div className="space-y-6">
      {/* Feature Not Available Banner */}
      {showBanner && (
        <div className="relative bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 rounded-xl shadow-lg overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/20 via-orange-500/20 to-red-500/20 backdrop-blur-sm"></div>
          
          <div className="relative px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center">
                    <AlertCircle className="w-7 h-7 text-orange-600" />
                  </div>
                </div>
                
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-white mb-1 flex items-center">
                    Feature Not Available
                    <span className="ml-2 px-2 py-0.5 bg-white/20 backdrop-blur-sm rounded-full text-xs font-medium">
                      Coming Soon
                    </span>
                  </h3>
                  <p className="text-white/90 text-sm">
                    This messaging feature is currently under development and will be available soon. Stay tuned for updates!
                  </p>
                </div>
              </div>
              
              <button
                onClick={() => setShowBanner(false)}
                className="flex-shrink-0 ml-4 p-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-lg transition-all duration-200"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            </div>
          </div>
          
          {/* Animated border effect */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-yellow-300 via-orange-300 to-red-300 animate-pulse"></div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 flex items-center">
            <MessageSquare className="w-8 h-8 mr-3 text-blue-600" />
            Messages
          </h1>
          <p className="text-gray-600">Communicate with your students effectively</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <Plus className="w-4 h-4" />
            <span>New Message</span>
          </button>
        </div>
      </div>


      <div className="h-[calc(100vh-20rem)] flex bg-white rounded-xl shadow-sm border overflow-hidden">
        
        <div className={`${selectedChat ? 'hidden md:flex' : 'flex'} w-full md:w-1/3 border-r border-gray-200 flex-col`}>
          
          <div className="p-4 border-b border-gray-200 bg-gray-50">
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              />
            </div>
            
            <div className="flex items-center space-x-2">
              {['all', 'unread', 'pinned', 'online'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setFilterType(filter)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                    filterType === filter
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                  }`}
                >
                  {filter.charAt(0).toUpperCase() + filter.slice(1)}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {filteredConversations.map((conversation) => (
              <div
                key={conversation.id}
                onClick={() => {
                  setSelectedChat(conversation);
                  markAsRead(conversation.id);
                }}
                className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors relative ${
                  selectedChat?.id === conversation.id ? 'bg-blue-50 border-blue-200' : ''
                }`}
              >
                {conversation.isPinned && (
                  <Pin className="absolute top-2 right-2 w-3 h-3 text-blue-600" />
                )}
                
                <div className="flex items-start space-x-3">
                  <div className="relative">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold">
                        {conversation.studentName[0]}
                      </span>
                    </div>
                    {conversation.isOnline && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900 truncate">
                        {conversation.studentName}
                      </h3>
                      <span className="text-xs text-gray-500">
                        {conversation.lastMessageTime}
                      </span>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-1">
                      {conversation.studentClass}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-600 truncate pr-2">
                        {conversation.lastMessage}
                      </p>
                      {conversation.unreadCount > 0 && (
                        <span className="w-5 h-5 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center font-medium">
                          {conversation.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {filteredConversations.length === 0 && (
              <div className="p-8 text-center">
                <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No conversations found</p>
              </div>
            )}
          </div>
        </div>
        
        {selectedChat ? (
          <div className="flex-1 flex flex-col">
            
            <div className="p-4 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                
                <div className="flex items-center space-x-3">
                  <button 
                    onClick={() => setSelectedChat(null)}
                    className="md:hidden p-1 hover:bg-gray-200 rounded-lg"
                  >
                    <X className="w-5 h-5 text-gray-600" />
                  </button>
                  
                  <div className="relative">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold">
                        {selectedChat.studentName[0]}
                      </span>
                    </div>
                    {selectedChat.isOnline && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                    )}
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {selectedChat.studentName}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {selectedChat.studentClass} • {selectedChat.isOnline ? 'Online' : 'Offline'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button 
                    onClick={() => togglePin(selectedChat.id)}
                    className={`p-2 rounded-lg transition-colors ${
                      selectedChat.isPinned 
                        ? 'bg-blue-100 text-blue-600' 
                        : 'hover:bg-gray-200 text-gray-600'
                    }`}
                    title={selectedChat.isPinned ? 'Unpin' : 'Pin'}
                  >
                    <Pin className="w-4 h-4" />
                  </button>
                  <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors text-gray-600">
                    <Phone className="w-4 h-4" />
                  </button>
                  <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors text-gray-600">
                    <Video className="w-4 h-4" />
                  </button>
                  <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors text-gray-600">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
              {selectedChat.messages.map(message => renderMessage(message))}
              
              {isTyping && (
                <div className="flex justify-start mb-4">
                  <div className="bg-gray-200 rounded-2xl px-4 py-2">
                    <div className="flex items-center space-x-1">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                      <span className="text-xs text-gray-500 ml-2">typing...</span>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
            
            <div className="p-4 border-t border-gray-200 bg-white">
              <div className="flex items-end space-x-3">
                
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <Paperclip className="w-5 h-5" />
                </button>
                
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.pdf,.doc,.docx,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                
                <div className="flex-1 relative">
                  <textarea
                    value={messageText}
                    onChange={(e) => {
                      setMessageText(e.target.value);
                      setIsTyping(e.target.value.length > 0);
                    }}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage();
                      }
                    }}
                    placeholder="Type a message..."
                    rows={1}
                    className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    style={{ minHeight: '44px', maxHeight: '120px' }}
                  />
                  
                  <button 
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600 hover:text-blue-600"
                  >
                    <Smile className="w-5 h-5" />
                  </button>
                </div>
                
                <button
                  onClick={sendMessage}
                  disabled={!messageText.trim()}
                  className={`p-3 rounded-full transition-all ${
                    messageText.trim()
                      ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
            
          </div>
        ) : (
          <div className="hidden md:flex flex-1 items-center justify-center bg-gray-50">
            <div className="text-center">
              <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Select a conversation
              </h3>
              <p className="text-gray-600">
                Choose a student from the list to start messaging
              </p>
            </div>
          </div>
        )}
        
      </div>
    </div>
  );
}
