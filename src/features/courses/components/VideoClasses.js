'use client'
import { useState } from 'react';
import SubjectsBookLibrary from '@/components/SubjectsHome';
import WorkingVideoPlayer from '@/components/WorkingVideoPlayer';

export default function StudentDashboard() {
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedBookData, setSelectedBookData] = useState(null); // ✅ NEW
  const [selectedVideo, setSelectedVideo] = useState(null);

  // ✅ FIXED: Handle subject selection with BOTH parameters
  const handleSubjectSelect = (subjectName, bookData) => {
    console.log('📥 Parent received:', { subjectName, bookData });
    setSelectedSubject(subjectName);
    setSelectedBookData(bookData); // ✅ Store complete book data
    setSelectedVideo(null);
  };

  const handleBackToSubjects = () => {
    setSelectedSubject(null);
    setSelectedBookData(null); // ✅ Clear book data
    setSelectedVideo(null);
  };

  return (
    <div className="min-h-screen bg-white">
      {!selectedSubject ? (
        <SubjectsBookLibrary 
          onSubjectSelect={handleSubjectSelect}
        />
      ) : (
        <WorkingVideoPlayer
          selectedSubject={selectedSubject}
          selectedBookData={selectedBookData} // ✅ Pass book data
          onBackToSubjects={handleBackToSubjects}
          selectedVideo={selectedVideo}
          onVideoSelect={setSelectedVideo}
        />
      )}
    </div>
  );
}
