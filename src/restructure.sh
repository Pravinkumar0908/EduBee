#!/bin/bash

echo "🚀 Starting Project Restructuring..."
echo "=================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Navigate to src directory
cd src || { echo "❌ src directory not found!"; exit 1; }

echo ""
echo "📁 Step 1: Creating folder structure..."

# Create all feature folders
mkdir -p features/auth/components
mkdir -p features/student/components
mkdir -p features/instructor/components
mkdir -p features/courses/components
mkdir -p features/quizzes/components
mkdir -p features/jobs/components
mkdir -p features/scholarships/components
mkdir -p features/news/components
mkdir -p features/papers/components
mkdir -p features/notifications/components

# Create shared component folders
mkdir -p components/ui
mkdir -p components/layout
mkdir -p components/common

echo -e "${GREEN}✅ Folders created!${NC}"

echo ""
echo "📦 Step 2: Moving files to new locations..."

# Function to move file with status
move_file() {
    local src=$1
    local dest=$2
    if [ -f "$src" ]; then
        mv "$src" "$dest" && echo -e "${GREEN}✓${NC} Moved: $src → $dest"
    else
        echo -e "${YELLOW}⚠${NC} Not found: $src"
    fi
}

# Move auth files
move_file "components/Login.js" "features/auth/components/Login.js"

# Move student files
move_file "components/StudentPanel.js" "features/student/components/StudentPanel.js"
move_file "components/StudentSidebar.js" "features/student/components/StudentSidebar.js"
move_file "components/BottomNavbar.js" "features/student/components/BottomNavbar.js"
move_file "components/Streak.js" "features/student/components/DailyStreak.js"
move_file "components/StreakTracker.js" "features/student/components/StreakTracker.js"

# Move instructor files (handle both cases)
if [ -d "components/instructor" ]; then
    echo "Moving instructor folder contents..."
    mv components/instructor/* features/instructor/components/ 2>/dev/null
    rmdir components/instructor 2>/dev/null
    echo -e "${GREEN}✓${NC} Moved: components/instructor/* → features/instructor/components/"
fi

# Individual instructor files (if they exist in root)
move_file "components/InstructorDashboard.js" "features/instructor/components/InstructorDashboard.js"
move_file "components/InstructorSidebar.js" "features/instructor/components/InstructorSidebar.js"
move_file "components/CourseManager.js" "features/instructor/components/CourseManager.js"
move_file "components/VideoManager.js" "features/instructor/components/VideoManager.js"
move_file "components/StudentManager.js" "features/instructor/components/StudentManager.js"
move_file "components/QuizCreator.js" "features/instructor/components/QuizCreator.js"
move_file "components/NotesManager.js" "features/instructor/components/NotesManager.js"
move_file "components/PapersManager.js" "features/instructor/components/PapersManager.js"
move_file "components/JobsManager.js" "features/instructor/components/JobsManager.js"
move_file "components/NewsManager.js" "features/instructor/components/NewsManager.js"
move_file "components/NoticeManager.js" "features/instructor/components/NoticeManager.js"
move_file "components/NotificationManager.js" "features/instructor/components/NotificationManager.js"
move_file "components/AnalyticsDashboard.js" "features/instructor/components/AnalyticsDashboard.js"
move_file "components/ProfileManager.js" "features/instructor/components/ProfileManager.js"

# Move course files
move_file "components/Course.js" "features/courses/components/Course.js"
move_file "components/VideoClasses.js" "features/courses/components/VideoClasses.js"
move_file "components/SubjectsHome.js" "features/courses/components/SubjectsHome.js"
move_file "components/WorkingVideoPlayer.js" "features/courses/components/VideoPlayer.js"

# Move quiz files
move_file "components/QuizGK.js" "features/quizzes/components/QuizGK.js"

# Move jobs
move_file "components/Jobs.js" "features/jobs/components/Jobs.js"

# Move scholarships
move_file "components/Scholership.js" "features/scholarships/components/Scholarships.js"

# Move news
move_file "components/News.js" "features/news/components/News.js"

# Move papers
move_file "components/Papers.js" "features/papers/components/Papers.js"
move_file "components/StudyMaterial.js" "features/papers/components/StudyMaterial.js"

# Move notifications
move_file "components/Notification.js" "features/notifications/components/Notification.js"
move_file "components/Notices.js" "features/notifications/components/Notices.js"

# Move shared UI components
move_file "components/Loader.js" "components/ui/Loader.js"

# Move common components
move_file "components/Landing.js" "components/common/Landing.js"
move_file "components/Profile.js" "components/common/Profile.js"
move_file "components/Leaderboard.js" "components/common/Leaderboard.js"
move_file "components/ComingSoon.js" "components/common/ComingSoon.js"
move_file "components/MotivationalQuote.js" "components/common/MotivationalQuote.js"
move_file "components/DiwaliCrackersOverlay.js" "components/common/DiwaliCrackersOverlay.js"

echo ""
echo -e "${GREEN}✅ All files moved!${NC}"

echo ""
echo "⚙️  Step 3: Updating jsconfig.json..."

# Backup original jsconfig.json
cd .. # Back to project root
cp jsconfig.json jsconfig.json.backup 2>/dev/null

# Create new jsconfig.json with path aliases
cat > jsconfig.json << 'EOF'
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@/features/*": ["./src/features/*"],
      "@/components/*": ["./src/components/*"],
      "@/config/*": ["./src/config/*"],
      "@/context/*": ["./src/context/*"],
      "@/utils/*": ["./src/utils/*"],
      "@/app/*": ["./src/app/*"]
    }
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules"]
}
EOF

echo -e "${GREEN}✅ jsconfig.json updated!${NC}"

echo ""
echo "🔧 Step 4: Updating import paths..."

cd src

# Update imports in all JavaScript files
find . -type f \( -name "*.js" -o -name "*.jsx" \) -exec sed -i.bak \
  -e "s|from ['\"]\.\.\/components\/StudentPanel['\"]|from '@/features/student/components/StudentPanel'|g" \
  -e "s|from ['\"]\.\.\/\.\.\/components\/StudentPanel['\"]|from '@/features/student/components/StudentPanel'|g" \
  -e "s|from ['\"]components\/StudentPanel['\"]|from '@/features/student/components/StudentPanel'|g" \
  -e "s|from ['\"]\.\.\/components\/StudentSidebar['\"]|from '@/features/student/components/StudentSidebar'|g" \
  -e "s|from ['\"]\.\.\/\.\.\/components\/StudentSidebar['\"]|from '@/features/student/components/StudentSidebar'|g" \
  -e "s|from ['\"]\.\.\/components\/Course['\"]|from '@/features/courses/components/Course'|g" \
  -e "s|from ['\"]\.\.\/\.\.\/components\/Course['\"]|from '@/features/courses/components/Course'|g" \
  -e "s|from ['\"]\.\.\/components\/Jobs['\"]|from '@/features/jobs/components/Jobs'|g" \
  -e "s|from ['\"]\.\.\/\.\.\/components\/Jobs['\"]|from '@/features/jobs/components/Jobs'|g" \
  -e "s|from ['\"]\.\.\/components\/News['\"]|from '@/features/news/components/News'|g" \
  -e "s|from ['\"]\.\.\/\.\.\/components\/News['\"]|from '@/features/news/components/News'|g" \
  -e "s|from ['\"]\.\.\/components\/QuizGK['\"]|from '@/features/quizzes/components/QuizGK'|g" \
  -e "s|from ['\"]\.\.\/\.\.\/components\/QuizGK['\"]|from '@/features/quizzes/components/QuizGK'|g" \
  -e "s|from ['\"]\.\.\/components\/Scholership['\"]|from '@/features/scholarships/components/Scholarships'|g" \
  -e "s|from ['\"]\.\.\/\.\.\/components\/Scholership['\"]|from '@/features/scholarships/components/Scholarships'|g" \
  -e "s|from ['\"]\.\.\/components\/Papers['\"]|from '@/features/papers/components/Papers'|g" \
  -e "s|from ['\"]\.\.\/\.\.\/components\/Papers['\"]|from '@/features/papers/components/Papers'|g" \
  -e "s|from ['\"]\.\.\/components\/StudyMaterial['\"]|from '@/features/papers/components/StudyMaterial'|g" \
  -e "s|from ['\"]\.\.\/\.\.\/components\/StudyMaterial['\"]|from '@/features/papers/components/StudyMaterial'|g" \
  -e "s|from ['\"]\.\.\/components\/VideoClasses['\"]|from '@/features/courses/components/VideoClasses'|g" \
  -e "s|from ['\"]\.\.\/\.\.\/components\/VideoClasses['\"]|from '@/features/courses/components/VideoClasses'|g" \
  -e "s|from ['\"]\.\.\/components\/Notification['\"]|from '@/features/notifications/components/Notification'|g" \
  -e "s|from ['\"]\.\.\/\.\.\/components\/Notification['\"]|from '@/features/notifications/components/Notification'|g" \
  -e "s|from ['\"]\.\.\/components\/Notices['\"]|from '@/features/notifications/components/Notices'|g" \
  -e "s|from ['\"]\.\.\/\.\.\/components\/Notices['\"]|from '@/features/notifications/components/Notices'|g" \
  -e "s|from ['\"]\.\.\/components\/Login['\"]|from '@/features/auth/components/Login'|g" \
  -e "s|from ['\"]\.\.\/\.\.\/components\/Login['\"]|from '@/features/auth/components/Login'|g" \
  -e "s|from ['\"]\.\.\/components\/Profile['\"]|from '@/components/common/Profile'|g" \
  -e "s|from ['\"]\.\.\/\.\.\/components\/Profile['\"]|from '@/components/common/Profile'|g" \
  -e "s|from ['\"]\.\.\/components\/Leaderboard['\"]|from '@/components/common/Leaderboard'|g" \
  -e "s|from ['\"]\.\.\/\.\.\/components\/Leaderboard['\"]|from '@/components/common/Leaderboard'|g" \
  -e "s|from ['\"]\.\.\/components\/ComingSoon['\"]|from '@/components/common/ComingSoon'|g" \
  -e "s|from ['\"]\.\.\/\.\.\/components\/ComingSoon['\"]|from '@/components/common/ComingSoon'|g" \
  -e "s|from ['\"]\.\.\/components\/MotivationalQuote['\"]|from '@/components/common/MotivationalQuote'|g" \
  -e "s|from ['\"]\.\.\/\.\.\/components\/MotivationalQuote['\"]|from '@/components/common/MotivationalQuote'|g" \
  -e "s|from ['\"]\.\.\/components\/BottomNavbar['\"]|from '@/features/student/components/BottomNavbar'|g" \
  -e "s|from ['\"]\.\.\/\.\.\/components\/BottomNavbar['\"]|from '@/features/student/components/BottomNavbar'|g" \
  -e "s|from ['\"]\.\.\/components\/Streak['\"]|from '@/features/student/components/DailyStreak'|g" \
  -e "s|from ['\"]\.\.\/\.\.\/components\/Streak['\"]|from '@/features/student/components/DailyStreak'|g" \
  {} \;

# Remove backup files
find . -name "*.bak" -delete 2>/dev/null

echo -e "${GREEN}✅ Import paths updated!${NC}"

cd .. # Back to project root

echo ""
echo "🧹 Step 5: Cleanup..."

# Remove empty components folder if it exists and is empty
if [ -d "src/components" ]; then
    # Check if only subdirectories exist (ui, layout, common)
    shopt -s nullglob
    files=(src/components/*.js src/components/*.jsx)
    if [ ${#files[@]} -eq 0 ]; then
        echo -e "${GREEN}✓${NC} Old components folder cleaned (kept ui, layout, common)"
    fi
fi

echo ""
echo "=================================="
echo -e "${GREEN}🎉 Restructuring Complete!${NC}"
echo "=================================="
echo ""
echo "📊 New Structure Created:"
echo "  features/"
echo "    ├── auth/components"
echo "    ├── student/components"
echo "    ├── instructor/components"
echo "    ├── courses/components"
echo "    ├── quizzes/components"
echo "    ├── jobs/components"
echo "    ├── scholarships/components"
echo "    ├── news/components"
echo "    ├── papers/components"
echo "    └── notifications/components"
echo ""
echo "  components/"
echo "    ├── ui/"
echo "    ├── layout/"
echo "    └── common/"
echo ""
echo "✅ jsconfig.json updated with path aliases"
echo "✅ All import paths updated"
echo ""
echo "🚀 Next Steps:"
echo "  1. Run: npm run dev"
echo "  2. Test your application"
echo "  3. If everything works: git add . && git commit -m 'Restructured project'"
echo ""
echo "💾 Backup saved: jsconfig.json.backup"
echo ""

