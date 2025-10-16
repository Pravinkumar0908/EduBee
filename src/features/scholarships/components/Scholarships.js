// components/Scholarships.jsx
import React, { useState, useEffect } from 'react';
import {
    ArrowLeft,
    Search,
    Filter,
    Calendar,
    DollarSign,
    Users,
    Award,
    Clock,
    BookOpen,
    GraduationCap,
    Star,
    Eye,
    Heart,
    Bookmark,
    Share2,
    ExternalLink,
    CheckCircle,
    AlertTriangle,
    Info,
    MapPin,
    Target,
    TrendingUp,
    Zap,
    Gift,
    Trophy,
    Briefcase,
    Globe,
    School,
    FileText,
    Download,
    Bell,
    ChevronRight,
    X,
    Plus,
    Sparkles,
    Crown,
    Diamond
} from 'lucide-react';

const Scholarships = ({ onBack }) => {
    const [activeCategory, setActiveCategory] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState('deadline');
    const [filterBy, setFilterBy] = useState('all');
    const [bookmarkedScholarships, setBookmarkedScholarships] = useState(new Set());
    const [appliedScholarships, setAppliedScholarships] = useState(new Set());
    const [selectedScholarship, setSelectedScholarship] = useState(null);
    const [showAlert, setShowAlert] = useState(null);

    // Categories for scholarships
    const categories = [
        { id: 'all', name: 'All Scholarships', count: 245, icon: Award, color: 'blue' },
        { id: 'merit', name: 'Merit Based', count: 85, icon: Trophy, color: 'yellow' },
        { id: 'need', name: 'Need Based', count: 62, icon: Heart, color: 'red' },
        { id: 'international', name: 'International', count: 43, icon: Globe, color: 'green' },
        { id: 'research', name: 'Research', count: 35, icon: BookOpen, color: 'purple' },
        { id: 'sports', name: 'Sports', count: 20, icon: Target, color: 'orange' }
    ];

    // Alert types for deadlines
    const alertTypes = {
        urgent: { icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-100 dark:bg-red-900/20' },
        warning: { icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-100 dark:bg-yellow-900/20' },
        info: { icon: Info, color: 'text-blue-600', bg: 'bg-blue-100 dark:bg-blue-900/20' }
    };

    // Scholarship data
    const scholarships = [
        {
            id: 1,
            title: 'National Merit Scholarship Program',
            subtitle: 'राष्ट्रीय मेधा छात्रवृत्ति कार्यक्रम',
            provider: 'Government of India',
            amount: '₹2,00,000',
            amountType: 'Full Tuition',
            duration: '4 Years',
            deadline: '2025-10-15',
            category: 'merit',
            level: 'Undergraduate',
            field: 'All Fields',
            location: 'India',
            applicants: 15420,
            winners: 500,
            description: 'Prestigious scholarship for students with outstanding academic performance and leadership qualities.',
            requirements: [
                'Minimum 90% in 12th grade',
                'Excellent academic record',
                'Leadership experience',
                'Community service involvement'
            ],
            benefits: [
                'Full tuition coverage',
                'Monthly stipend of ₹5,000',
                'Book allowance',
                'Research opportunities'
            ],
            provider_logo: '/api/placeholder/80/80',
            banner: '/api/placeholder/400/200',
            tags: ['Merit', 'Government', 'Full Coverage', 'Prestigious'],
            urgency: 'warning',
            featured: true,
            renewable: true,
            rating: 4.9,
            reviews: 1245,
            documents: ['Academic Transcripts', 'Recommendation Letters', 'Statement of Purpose', 'Income Certificate'],
            application_process: 'Online application with document upload',
            contact_email: 'scholarships@gov.in',
            website: 'https://scholarships.gov.in'
        },
        {
            id: 2,
            title: 'Tata Trust Education Scholarship',
            subtitle: 'टाटा ट्रस्ट शिक्षा छात्रवृत्ति',
            provider: 'Tata Trusts',
            amount: '₹1,50,000',
            amountType: 'Annual',
            duration: '2 Years',
            deadline: '2025-09-30',
            category: 'need',
            level: 'Graduate',
            field: 'Engineering, Medicine',
            location: 'Pan India',
            applicants: 8950,
            winners: 200,
            description: 'Support for economically disadvantaged students pursuing professional courses.',
            requirements: [
                'Family income less than ₹4 lakh',
                'Admission to recognized institution',
                'Good academic record',
                'Financial need proof'
            ],
            benefits: [
                'Annual scholarship amount',
                'Mentorship program',
                'Career guidance',
                'Networking opportunities'
            ],
            provider_logo: '/api/placeholder/80/80',
            banner: '/api/placeholder/400/200',
            tags: ['Need Based', 'Corporate', 'Professional', 'Mentorship'],
            urgency: 'urgent',
            featured: true,
            renewable: true,
            rating: 4.8,
            reviews: 892,
            documents: ['Income Certificate', 'Academic Records', 'Admission Proof', 'Bank Details'],
            application_process: 'Online application through Tata Trust portal',
            contact_email: 'education@tatatrusts.org',
            website: 'https://www.tatatrusts.org'
        },
        {
            id: 3,
            title: 'Fulbright-Nehru Master\'s Fellowship',
            subtitle: 'फुलब्राइट-नेहरू मास्टर्स फेलोशिप',
            provider: 'US-India Educational Foundation',
            amount: '$25,000',
            amountType: 'Annual',
            duration: '2 Years',
            deadline: '2025-11-15',
            category: 'international',
            level: 'Graduate',
            field: 'All Fields',
            location: 'United States',
            applicants: 2340,
            winners: 25,
            description: 'Prestigious international fellowship for Master\'s study in the United States.',
            requirements: [
                'Bachelor\'s degree with excellent grades',
                'TOEFL/IELTS scores',
                'GRE/GMAT scores (if required)',
                'Strong statement of purpose'
            ],
            benefits: [
                'Full tuition coverage',
                'Living allowance',
                'Health insurance',
                'Round-trip travel'
            ],
            provider_logo: '/api/placeholder/80/80',
            banner: '/api/placeholder/400/200',
            tags: ['International', 'USA', 'Full Coverage', 'Prestigious'],
            urgency: 'info',
            featured: true,
            renewable: false,
            rating: 4.9,
            reviews: 567,
            documents: ['Academic Transcripts', 'TOEFL/IELTS', 'GRE/GMAT', 'Essays', 'Recommendations'],
            application_process: 'Online application through USIEF portal',
            contact_email: 'fulbright@usief.org.in',
            website: 'https://www.usief.org.in'
        },
        {
            id: 4,
            title: 'INSPIRE Fellowship for Research',
            subtitle: 'इंस्पायर अनुसंधान फेलोशिप',
            provider: 'Department of Science & Technology',
            amount: '₹80,000',
            amountType: 'Monthly',
            duration: '5 Years',
            deadline: '2025-12-31',
            category: 'research',
            level: 'PhD',
            field: 'Science & Technology',
            location: 'India',
            applicants: 5670,
            winners: 1000,
            description: 'Fellowship for pursuing doctoral research in science and technology.',
            requirements: [
                'Master\'s in Science/Engineering',
                'NET/GATE qualification',
                'Research proposal',
                'Age limit: 32 years'
            ],
            benefits: [
                'Monthly fellowship',
                'Contingency allowance',
                'HRA as per rules',
                'Conference support'
            ],
            provider_logo: '/api/placeholder/80/80',
            banner: '/api/placeholder/400/200',
            tags: ['Research', 'PhD', 'Science', 'Government'],
            urgency: 'info',
            featured: false,
            renewable: true,
            rating: 4.7,
            reviews: 743,
            documents: ['Master\'s Certificate', 'NET/GATE', 'Research Proposal', 'Supervisor Consent'],
            application_process: 'Online application through DST portal',
            contact_email: 'inspire@dst.gov.in',
            website: 'https://www.inspire-dst.gov.in'
        },
        {
            id: 5,
            title: 'Rajiv Gandhi National Fellowship',
            subtitle: 'राजीव गांधी राष्ट्रीय फेलोशिप',
            provider: 'University Grants Commission',
            amount: '₹31,000',
            amountType: 'Monthly',
            duration: '5 Years',
            deadline: '2025-10-30',
            category: 'need',
            level: 'PhD',
            field: 'All Subjects',
            location: 'India',
            applicants: 12450,
            winners: 2000,
            description: 'Fellowship for SC/ST/OBC students pursuing doctoral studies.',
            requirements: [
                'Belong to SC/ST/OBC category',
                'NET/JRF qualified',
                'Master\'s degree',
                'Age limit: 32 years'
            ],
            benefits: [
                'Monthly fellowship',
                'Contingency grant',
                'Escort/Reader allowance',
                'HRA benefits'
            ],
            provider_logo: '/api/placeholder/80/80',
            banner: '/api/placeholder/400/200',
            tags: ['SC/ST/OBC', 'PhD', 'UGC', 'Fellowship'],
            urgency: 'warning',
            featured: false,
            renewable: true,
            rating: 4.6,
            reviews: 1023,
            documents: ['Caste Certificate', 'NET Certificate', 'Academic Records', 'Research Proposal'],
            application_process: 'Online through UGC portal',
            contact_email: 'rgnsf@ugc.ac.in',
            website: 'https://www.ugc.ac.in'
        },
        {
            id: 6,
            title: 'Khelo India Sports Scholarship',
            subtitle: 'खेलो इंडिया खेल छात्रवृत्ति',
            provider: 'Ministry of Youth Affairs & Sports',
            amount: '₹5,00,000',
            amountType: 'Annual',
            duration: '8 Years',
            deadline: '2025-09-15',
            category: 'sports',
            level: 'School/College',
            field: 'Sports',
            location: 'India',
            applicants: 3240,
            winners: 300,
            description: 'Scholarship for talented young athletes to excel in sports.',
            requirements: [
                'Age: 10-18 years',
                'Performance in district/state competitions',
                'Sports achievement certificates',
                'Medical fitness certificate'
            ],
            benefits: [
                'Annual scholarship',
                'Coaching support',
                'Sports equipment',
                'Competition exposure'
            ],
            provider_logo: '/api/placeholder/80/80',
            banner: '/api/placeholder/400/200',
            tags: ['Sports', 'Youth', 'Government', 'Talent'],
            urgency: 'urgent',
            featured: false,
            renewable: true,
            rating: 4.5,
            reviews: 456,
            documents: ['Age Proof', 'Sports Certificates', 'Medical Certificate', 'Performance Records'],
            application_process: 'Online through Khelo India portal',
            contact_email: 'support@kheloindia.gov.in',
            website: 'https://www.kheloindia.gov.in'
        }
    ];

    // Helper functions
    const getColorClasses = (color) => {
        const colors = {
            blue: 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
            yellow: 'text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800',
            red: 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/20 border-red-200 dark:border-red-800',
            green: 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/20 border-green-200 dark:border-green-800',
            purple: 'text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800',
            orange: 'text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
        };
        return colors[color] || colors.blue;
    };

    const getDaysUntilDeadline = (deadline) => {
        const today = new Date();
        const deadlineDate = new Date(deadline);
        const diffTime = deadlineDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    const getUrgencyInfo = (scholarship) => {
        const days = getDaysUntilDeadline(scholarship.deadline);
        if (days <= 7) return { type: 'urgent', message: `${days} days left!` };
        if (days <= 30) return { type: 'warning', message: `${days} days left` };
        return { type: 'info', message: `${days} days left` };
    };

    const handleBookmark = (scholarshipId) => {
        const newBookmarks = new Set(bookmarkedScholarships);
        if (newBookmarks.has(scholarshipId)) {
            newBookmarks.delete(scholarshipId);
        } else {
            newBookmarks.add(scholarshipId);
        }
        setBookmarkedScholarships(newBookmarks);
    };

    const handleApply = (scholarshipId) => {
        const newApplied = new Set(appliedScholarships);
        newApplied.add(scholarshipId);
        setAppliedScholarships(newApplied);
        setShowAlert({ type: 'success', message: 'Application submitted successfully!' });
        setTimeout(() => setShowAlert(null), 3000);
    };

    const filteredScholarships = scholarships.filter(scholarship => {
        const matchesSearch = scholarship.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            scholarship.provider.toLowerCase().includes(searchQuery.toLowerCase()) ||
            scholarship.field.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = activeCategory === 'all' || scholarship.category === activeCategory;
        const matchesFilter = filterBy === 'all' ||
            (filterBy === 'featured' && scholarship.featured) ||
            (filterBy === 'renewable' && scholarship.renewable);
        return matchesSearch && matchesCategory && matchesFilter;
    });

    // Scholarship Card Component
    const ScholarshipCard = ({ scholarship }) => {
        const urgency = getUrgencyInfo(scholarship);
        const AlertIcon = alertTypes[urgency.type].icon;

        return (
            <div className="group bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200 dark:border-gray-700 overflow-hidden">
                {/* Banner/Header */}
                <div className="relative h-48 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-700 dark:to-gray-600 overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-purple-500/20"></div>

                    {/* Featured Badge */}
                    {scholarship.featured && (
                        <div className="absolute top-3 left-3 z-10">
                            <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center space-x-1">
                                <Crown className="w-3 h-3" />
                                <span>Featured</span>
                            </div>
                        </div>
                    )}

                    {/* Urgency Badge */}
                    <div className="absolute top-3 right-3 z-10">
                        <div className={`${alertTypes[urgency.type].bg} text-current px-3 py-1 rounded-full text-xs font-bold flex items-center space-x-1`}>
                            <AlertIcon className={`w-3 h-3 ${alertTypes[urgency.type].color}`} />
                            <span className={alertTypes[urgency.type].color}>{urgency.message}</span>
                        </div>
                    </div>

                    {/* Provider Logo */}
                    <div className="absolute bottom-4 left-4">
                        <div className="w-16 h-16 bg-white/90 dark:bg-gray-800/90 rounded-xl flex items-center justify-center backdrop-blur-sm">
                            <Award className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                        </div>
                    </div>

                    {/* Amount Badge */}
                    <div className="absolute bottom-4 right-4">
                        <div className="bg-green-600 text-white px-4 py-2 rounded-lg font-bold text-lg flex items-center space-x-1">
                            <DollarSign className="w-5 h-5" />
                            <span>{scholarship.amount}</span>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3">
                        <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                                {scholarship.title}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-1">{scholarship.subtitle}</p>
                            <p className="text-sm font-medium text-blue-600 dark:text-blue-400">{scholarship.provider}</p>
                        </div>

                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                handleBookmark(scholarship.id);
                            }}
                            className={`p-2 rounded-lg transition-all ${bookmarkedScholarships.has(scholarship.id)
                                    ? 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400'
                                    : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500'
                                }`}
                        >
                            <Bookmark className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2 mb-4">
                        {scholarship.tags.slice(0, 3).map((tag, index) => (
                            <span key={index} className="px-2 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 text-xs rounded-full">
                                {tag}
                            </span>
                        ))}
                        {scholarship.tags.length > 3 && (
                            <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs rounded-full">
                                +{scholarship.tags.length - 3}
                            </span>
                        )}
                    </div>

                    {/* Description */}
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                        {scholarship.description}
                    </p>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                        <div className="flex items-center space-x-2">
                            <GraduationCap className="w-4 h-4 text-gray-500" />
                            <div>
                                <p className="text-gray-500 dark:text-gray-400">Level</p>
                                <p className="font-medium text-gray-900 dark:text-white">{scholarship.level}</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Clock className="w-4 h-4 text-gray-500" />
                            <div>
                                <p className="text-gray-500 dark:text-gray-400">Duration</p>
                                <p className="font-medium text-gray-900 dark:text-white">{scholarship.duration}</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-2">
                            <BookOpen className="w-4 h-4 text-gray-500" />
                            <div>
                                <p className="text-gray-500 dark:text-gray-400">Field</p>
                                <p className="font-medium text-gray-900 dark:text-white">{scholarship.field}</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-2">
                            <MapPin className="w-4 h-4 text-gray-500" />
                            <div>
                                <p className="text-gray-500 dark:text-gray-400">Location</p>
                                <p className="font-medium text-gray-900 dark:text-white">{scholarship.location}</p>
                            </div>
                        </div>
                    </div>

                    {/* Competition Info */}
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 mb-4">
                        <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center space-x-2">
                                <Users className="w-4 h-4 text-gray-500" />
                                <span className="text-gray-600 dark:text-gray-400">
                                    {scholarship.applicants.toLocaleString()} applicants
                                </span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <Trophy className="w-4 h-4 text-yellow-500" />
                                <span className="text-gray-600 dark:text-gray-400">
                                    {scholarship.winners} winners
                                </span>
                            </div>
                        </div>
                        <div className="mt-2">
                            <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                                <div
                                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${(scholarship.winners / scholarship.applicants) * 100}%` }}
                                ></div>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                                Success rate: {((scholarship.winners / scholarship.applicants) * 100).toFixed(1)}%
                            </p>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex items-center space-x-3">
                            <div className="flex items-center space-x-1">
                                <Calendar className="w-4 h-4 text-gray-500" />
                                <span className="text-sm text-gray-600 dark:text-gray-400">
                                    {new Date(scholarship.deadline).toLocaleDateString()}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center space-x-2">
                            <button
                                onClick={() => setSelectedScholarship(scholarship)}
                                className="px-3 py-1 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg text-sm font-medium transition-colors"
                            >
                                Details
                            </button>
                            {appliedScholarships.has(scholarship.id) ? (
                                <div className="px-4 py-2 bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400 rounded-lg text-sm font-medium flex items-center space-x-2">
                                    <CheckCircle className="w-4 h-4" />
                                    <span>Applied</span>
                                </div>
                            ) : (
                                <button
                                    onClick={() => handleApply(scholarship.id)}
                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
                                >
                                    Apply
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    // Scholarship Detail Modal
    const ScholarshipDetailModal = ({ scholarship, onClose }) => {
        if (!scholarship) return null;

        return (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                    <div className="sticky top-0 bg-white dark:bg-gray-800 p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{scholarship.title}</h2>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        >
                            <X className="w-6 h-6 text-gray-500" />
                        </button>
                    </div>

                    <div className="p-6 space-y-6">
                        {/* Basic Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Scholarship Details</h3>
                                    <div className="space-y-2">
                                        <p><strong>Provider:</strong> {scholarship.provider}</p>
                                        <p><strong>Amount:</strong> {scholarship.amount} ({scholarship.amountType})</p>
                                        <p><strong>Duration:</strong> {scholarship.duration}</p>
                                        <p><strong>Level:</strong> {scholarship.level}</p>
                                        <p><strong>Field:</strong> {scholarship.field}</p>
                                        <p><strong>Location:</strong> {scholarship.location}</p>
                                        <p><strong>Renewable:</strong> {scholarship.renewable ? 'Yes' : 'No'}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Application Info</h3>
                                    <div className="space-y-2">
                                        <p><strong>Deadline:</strong> {new Date(scholarship.deadline).toLocaleDateString()}</p>
                                        <p><strong>Applicants:</strong> {scholarship.applicants.toLocaleString()}</p>
                                        <p><strong>Winners:</strong> {scholarship.winners}</p>
                                        <p><strong>Success Rate:</strong> {((scholarship.winners / scholarship.applicants) * 100).toFixed(1)}%</p>
                                        <p><strong>Contact:</strong> {scholarship.contact_email}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Description</h3>
                            <p className="text-gray-600 dark:text-gray-400">{scholarship.description}</p>
                        </div>

                        {/* Requirements */}
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Requirements</h3>
                            <ul className="list-disc list-inside space-y-1 text-gray-600 dark:text-gray-400">
                                {scholarship.requirements.map((req, index) => (
                                    <li key={index}>{req}</li>
                                ))}
                            </ul>
                        </div>

                        {/* Benefits */}
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Benefits</h3>
                            <ul className="list-disc list-inside space-y-1 text-gray-600 dark:text-gray-400">
                                {scholarship.benefits.map((benefit, index) => (
                                    <li key={index}>{benefit}</li>
                                ))}
                            </ul>
                        </div>

                        {/* Documents */}
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Required Documents</h3>
                            <div className="grid grid-cols-2 gap-2">
                                {scholarship.documents.map((doc, index) => (
                                    <div key={index} className="flex items-center space-x-2 p-2 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                        <FileText className="w-4 h-4 text-blue-600" />
                                        <span className="text-sm text-gray-600 dark:text-gray-400">{doc}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-between pt-6 border-t border-gray-200 dark:border-gray-700">
                            <div className="flex items-center space-x-4">
                                <button
                                    onClick={() => handleBookmark(scholarship.id)}
                                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${bookmarkedScholarships.has(scholarship.id)
                                            ? 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400'
                                            : 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-400'
                                        }`}
                                >
                                    <Bookmark className="w-4 h-4" />
                                    <span>{bookmarkedScholarships.has(scholarship.id) ? 'Bookmarked' : 'Bookmark'}</span>
                                </button>
                                <button className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-400 rounded-lg transition-colors">
                                    <Share2 className="w-4 h-4" />
                                    <span>Share</span>
                                </button>
                                <a
                                    href={scholarship.website}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-400 rounded-lg transition-colors"
                                >
                                    <ExternalLink className="w-4 h-4" />
                                    <span>Official Website</span>
                                </a>
                            </div>

                            {appliedScholarships.has(scholarship.id) ? (
                                <div className="flex items-center space-x-2 px-6 py-3 bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400 rounded-lg">
                                    <CheckCircle className="w-5 h-5" />
                                    <span className="font-medium">Application Submitted</span>
                                </div>
                            ) : (
                                <button
                                    onClick={() => handleApply(scholarship.id)}
                                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                                >
                                    Apply Now
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 overflow-x-hidden">
            {/* Alert */}
            {showAlert && (
                <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${showAlert.type === 'success' ? 'bg-green-100 text-green-800 border border-green-200' :
                        showAlert.type === 'error' ? 'bg-red-100 text-red-800 border border-red-200' :
                            'bg-blue-100 text-blue-800 border border-blue-200'
                    }`}>
                    <div className="flex items-center space-x-2">
                        <CheckCircle className="w-5 h-5" />
                        <span className="font-medium">{showAlert.message}</span>
                        <button onClick={() => setShowAlert(null)} className="ml-4">
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="sticky top-0 z-30 bg-white/90 dark:bg-gray-800/90 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700">

            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
                {/* Search Bar */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 sm:p-6 shadow-lg border border-gray-200 dark:border-gray-700 mb-6 sm:mb-8">
                    <div className="flex flex-col lg:flex-row lg:items-center space-y-4 lg:space-y-0 lg:space-x-6">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                                type="text"
                                placeholder="Search scholarships, providers, fields..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                            />
                        </div>

                        <div className="flex items-center space-x-2 overflow-x-auto pb-2 lg:pb-0">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap flex-shrink-0">Quick:</span>
                            {['Merit', 'Need Based', 'International', 'Research'].map((filter) => (
                                <button
                                    key={filter}
                                    className="px-3 py-1 bg-gray-100 dark:bg-gray-700 hover:bg-blue-100 dark:hover:bg-blue-900/20 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 rounded-full text-sm transition-colors whitespace-nowrap flex-shrink-0"
                                >
                                    {filter}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Categories */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 mb-6 sm:mb-8">
                    {categories.map((category) => {
                        const IconComponent = category.icon;
                        const isActive = activeCategory === category.id;

                        return (
                            <button
                                key={category.id}
                                onClick={() => setActiveCategory(category.id)}
                                className={`p-3 sm:p-4 rounded-xl border-2 transition-all duration-200 ${isActive
                                        ? `${getColorClasses(category.color)} border-current`
                                        : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600'
                                    }`}
                            >
                                <div className="text-center">
                                    <div className={`w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2 sm:mb-3 rounded-xl flex items-center justify-center ${isActive ? 'bg-current/20' : 'bg-gray-100 dark:bg-gray-700 group-hover:bg-blue-100 dark:group-hover:bg-blue-900/20'
                                        }`}>
                                        <IconComponent className={`w-5 h-5 sm:w-6 sm:h-6 ${isActive ? 'text-current' : 'text-gray-600 dark:text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400'
                                            }`} />
                                    </div>
                                    <div className={`font-semibold text-xs sm:text-sm mb-1 line-clamp-2 ${isActive ? 'text-current' : 'text-gray-900 dark:text-white'
                                        }`}>
                                        {category.name}
                                    </div>
                                    <div className={`text-xs ${isActive ? 'text-current opacity-80' : 'text-gray-500 dark:text-gray-400'
                                        }`}>
                                        {category.count}
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>

                {/* Results Header */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                            {filteredScholarships.length} Scholarships Found
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400">
                            {activeCategory !== 'all' && `in ${categories.find(c => c.id === activeCategory)?.name}`}
                        </p>
                    </div>

                    <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
                        <Bell className="w-4 h-4" />
                        <span className="hidden sm:inline">Deadline Alerts</span>
                    </button>
                </div>

                {/* Scholarships Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
                    {filteredScholarships.map((scholarship) => (
                        <ScholarshipCard key={scholarship.id} scholarship={scholarship} />
                    ))}
                </div>

                {/* Empty State */}
                {filteredScholarships.length === 0 && (
                    <div className="text-center py-12">
                        <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Award className="w-10 h-10 sm:w-12 sm:h-12 text-gray-400" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No scholarships found</h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6 px-4">
                            Try adjusting your search terms or filters
                        </p>
                        <button
                            onClick={() => {
                                setSearchQuery('');
                                setActiveCategory('all');
                                setFilterBy('all');
                            }}
                            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                        >
                            Clear All Filters
                        </button>
                    </div>
                )}

                {/* Load More */}
                {filteredScholarships.length > 0 && (
                    <div className="text-center mt-12">
                        <button className="px-8 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 font-medium rounded-lg transition-colors">
                            Load More Scholarships
                        </button>
                    </div>
                )}
            </div>

            {/* Scholarship Detail Modal */}
            {selectedScholarship && (
                <ScholarshipDetailModal
                    scholarship={selectedScholarship}
                    onClose={() => setSelectedScholarship(null)}
                />
            )}
        </div>
    );
};

export default Scholarships;
