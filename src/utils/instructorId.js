// utils/instructorId.js

// Generate custom instructor ID like "3438DMUX"
export function generateInstructorId() {
  const numbers = Math.floor(1000 + Math.random() * 9000); // 4 digit number
  const letters = Math.random().toString(36).substring(2, 6).toUpperCase(); // 4 random letters
  return `${numbers}${letters}`;
}

// Validate instructor ID format
export function isValidInstructorId(id) {
  if (!id || typeof id !== 'string') return false;
  // Should be 8 characters: 4 numbers + 4 letters
  const pattern = /^[0-9]{4}[A-Z]{4}$/;
  return pattern.test(id);
}

// Get or create instructor ID for user
export function getInstructorId(user) {
  if (!user) return null;
  
  // Check if user already has instructor ID in their profile
  if (user.customClaims?.instructorId) {
    return user.customClaims.instructorId;
  }
  
  // Generate new one
  return generateInstructorId();
}

// Extract name from user data with fallbacks
export function getInstructorName(user) {
  if (!user) return 'Instructor';
  
  // Priority order: displayName > email prefix > 'Instructor'
  if (user.displayName && user.displayName.trim()) {
    return user.displayName.trim();
  }
  
  if (user.email) {
    // Extract name from email (before @)
    const emailPrefix = user.email.split('@')[0];
    // Convert email prefix to readable name (replace dots/underscores with spaces and capitalize)
    return emailPrefix
      .replace(/[._]/g, ' ')
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }
  
  return 'Instructor';
}

// Get instructor profile data with auto-generated values
export function getInstructorProfile(user) {
  if (!user) return null;
  
  return {
    id: getInstructorId(user),
    name: getInstructorName(user),
    email: user.email || '',
    photoURL: user.photoURL || '',
    uid: user.uid
  };
}
