#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 Creating Next.js App Router structure...${NC}"

# Create all route folders
routes=(
  "dashboard"
  "assistant"
  "study-material"
  "video-classes"
  "quiz"
  "courses"
  "papers"
  "books"
  "news"
  "jobs"
  "timetable"
  "notices"
  "scholarships"
  "profile"
  "refer"
)

for route in "${routes[@]}"
do
  echo -e "${GREEN}✓ Creating app/$route/page.js${NC}"
  mkdir -p "app/$route"
  
  # Create page.js with proper content
  cat > "app/$route/page.js" << 'EOF'
'use client'
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

export default function PageRoute() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto">
        <button
          onClick={() => router.back()}
          className="flex items-center text-gray-700 hover:text-blue-600 mb-6 bg-white px-4 py-2 rounded-xl shadow-md hover:shadow-lg transition-all"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back
        </button>
        
        <div className="bg-white rounded-3xl p-8 shadow-xl">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            ROUTE_NAME_PLACEHOLDER
          </h1>
          <p className="text-gray-600 text-lg">
            This page is under development. Content will be added soon.
          </p>
        </div>
      </div>
    </div>
  );
}
EOF

  # Replace placeholder with actual route name
  route_name=$(echo "$route" | sed 's/-/ /g' | awk '{for(i=1;i<=NF;i++) $i=toupper(substr($i,1,1)) tolower(substr($i,2));}1')
  sed -i.bak "s/ROUTE_NAME_PLACEHOLDER/$route_name/g" "app/$route/page.js"
  rm "app/$route/page.js.bak" 2>/dev/null || true
done

echo -e "${GREEN}✓ All routes created successfully!${NC}"
echo -e "${BLUE}📁 Structure created in app/ directory${NC}"
