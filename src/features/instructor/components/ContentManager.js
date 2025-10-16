'use client'
import { useState } from 'react';
import { Upload, Video, FileText, Plus, Eye, Edit, Trash2 } from 'lucide-react';

export default function ContentManager() {
  const [activeType, setActiveType] = useState('videos');
  const [showUploader, setShowUploader] = useState(false);

  const contentTypes = [
    { id: 'videos', label: 'Videos', icon: Video, color: 'red' },
    { id: 'notes', label: 'Notes', icon: FileText, color: 'green' }
  ];

  const sampleContent = {
    videos: [
      { id: 1, title: 'Physics - Motion & Forces', class: '9th', views: 1240, status: 'published' },
      { id: 2, title: 'Math - Algebra Basics', class: '8th', views: 890, status: 'draft' }
    ],
    notes: [
      { id: 1, title: 'Physics Formula Sheet', class: '12th', downloads: 456, status: 'published' },
      { id: 2, title: 'Chemistry Lab Manual', class: '10th', downloads: 234, status: 'published' }
    ]
  };

  if (showUploader) {
    return (
      <div className="bg-white rounded-xl p-8 shadow-sm border">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold mb-6">Upload {activeType === 'videos' ? 'Video' : 'Notes'}</h2>
          
          {/* Upload Area */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center mb-6">
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-lg font-medium text-gray-700 mb-2">
              Drag and drop your {activeType === 'videos' ? 'video' : 'files'} here
            </p>
            <p className="text-gray-500 mb-4">or click to browse</p>
            <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Choose Files
            </button>
          </div>

          {/* Form */}
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Title"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <div className="grid grid-cols-2 gap-4">
              <select className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                <option>Select Class</option>
                <option>6th Grade</option>
                <option>7th Grade</option>
                <option>8th Grade</option>
                <option>9th Grade</option>
                <option>10th Grade</option>
                <option>11th Grade</option>
                <option>12th Grade</option>
              </select>
              <select className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                <option>Select Subject</option>
                <option>Mathematics</option>
                <option>Physics</option>
                <option>Chemistry</option>
                <option>Biology</option>
                <option>English</option>
              </select>
            </div>
            <textarea
              placeholder="Description..."
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-4 mt-6">
            <button
              onClick={() => setShowUploader(false)}
              className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Upload
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Content Management</h2>
          <p className="text-gray-600">Upload and manage your teaching materials</p>
        </div>
        <button
          onClick={() => setShowUploader(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          <span>Upload Content</span>
        </button>
      </div>

      {/* Content Type Tabs */}
      <div className="border-b">
        <nav className="-mb-px flex space-x-8">
          {contentTypes.map((type) => (
            <button
              key={type.id}
              onClick={() => setActiveType(type.id)}
              className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                activeType === type.id
                  ? `border-${type.color}-500 text-${type.color}-600`
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <type.icon className="w-4 h-4" />
              <span>{type.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Content List */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="px-6 py-4 border-b bg-gray-50">
          <h3 className="font-medium text-gray-900 capitalize">My {activeType}</h3>
        </div>
        
        <div className="divide-y">
          {sampleContent[activeType].map((item) => (
            <div key={item.id} className="p-6 hover:bg-gray-50">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900">{item.title}</h4>
                  <div className="flex items-center space-x-4 mt-1">
                    <span className="text-sm text-gray-500">{item.class}</span>
                    <span className="text-sm text-gray-500">
                      {activeType === 'videos' ? `${item.views} views` : `${item.downloads} downloads`}
                    </span>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      item.status === 'published' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {item.status}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button className="p-2 text-gray-400 hover:text-blue-600">
                    <Eye className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-green-600">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-red-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
