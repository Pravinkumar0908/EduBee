'use client'
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import AOS from 'aos';
import 'aos/dist/aos.css';
import {
    BookOpen, Video, FileText, Briefcase, Gift,
    Target, Trophy, Brain, Sparkles,
    Check, ArrowRight, Play, Star,
    Zap, Shield, Heart, Users,
    ChevronRight, Menu, X, Facebook, Twitter, Instagram,
    Youtube, Linkedin, Rocket, Mail, Phone, MapPin,
    CheckCircle, TrendingUp, Clock, MessageCircle, Award, Loader2
} from 'lucide-react';

export default function Landing() {
    const router = useRouter();
    const [isScrolled, setIsScrolled] = useState(false);
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const [activeTestimonial, setActiveTestimonial] = useState(0);
    const [activeFaq, setActiveFaq] = useState(null);
    const [loading, setLoading] = useState(true);
    const [btnLoading, setBtnLoading] = useState({
        getStarted: false,
        login: false,
        instructor: false,
        enroll: {}
    });

    const features = [
        {
            icon: Video,
            title: 'Live Video Classes',
            description: '1000+ expert-led live sessions weekly with recordings',
            illustration: 'https://illustrations.popsy.co/amber/video-call.svg',
            color: 'from-red-500 to-pink-500'
        },
        {
            icon: FileText,
            title: 'Study Materials',
            description: 'Comprehensive notes, PDFs & worksheets for all subjects',
            illustration: 'https://illustrations.popsy.co/amber/creative-work.svg',
            color: 'from-blue-500 to-cyan-500'
        },
        {
            icon: BookOpen,
            title: 'Model Papers',
            description: '10 years previous year questions & sample papers',
            illustration: 'https://illustrations.popsy.co/amber/paper-documents.svg',
            color: 'from-purple-500 to-pink-500'
        },
        {
            icon: Brain,
            title: 'AI Quizzes',
            description: 'Adaptive testing with instant feedback & analytics',
            illustration: 'https://illustrations.popsy.co/amber/calculator.svg',
            color: 'from-green-500 to-teal-500'
        },
        {
            icon: Gift,
            title: 'Scholarships',
            description: '₹10L+ worth opportunities updated monthly',
            illustration: 'https://illustrations.popsy.co/amber/student-with-diploma.svg',
            color: 'from-yellow-500 to-orange-500'
        },
        {
            icon: Briefcase,
            title: 'Job Portal',
            description: 'Direct placements & career guidance support',
            illustration: 'https://illustrations.popsy.co/amber/student-going-to-school.svg',
            color: 'from-indigo-500 to-purple-500'
        },
        {
            icon: Trophy,
            title: 'Gamification',
            description: 'Earn points, badges & digital certificates',
            illustration: 'https://illustrations.popsy.co/amber/calculator.svg',
            color: 'from-orange-500 to-red-500'
        },
        {
            icon: Target,
            title: 'Goal Tracking',
            description: 'Smart progress monitoring & detailed analytics',
            illustration: 'https://illustrations.popsy.co/amber/app-launch.svg',
            color: 'from-teal-500 to-blue-500'
        }
    ];

    const courses = [
        {
            title: 'Class 8 Mastery Program',
            students: '7K+',
            rating: 4.9,
            image: 'https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?auto=format&fit=crop&w=900&q=60',
            badge: 'Top Rated'
        },
        {
            title: 'Class 10 Board Prep',
            students: '12K+',
            rating: 5.0,
            image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=60',
            badge: 'Board Special'
        },
        {
            title: 'Class 11 Science Stream',
            students: '10K+',
            rating: 4.9,
            image: 'https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?auto=format&fit=crop&w=900&q=60',
            badge: 'Advanced'
        },
        {
            title: 'Class 12 Final Booster',
            students: '14K+',
            rating: 5.0,
            image: 'https://illustrations.popsy.co/amber/student-with-diploma.svg',
            badge: 'Most Popular'
        }
    ];

    const testimonials = [
        {
            name: 'Priya Sharma',
            role: 'NEET AIR 147',
            rating: 5,
            text: 'EduBee transformed my preparation! The free resources are incredible and the AI quizzes helped me improve by 40%. Best decision ever! 🎯',
            location: 'Delhi',
            exam: 'NEET 2025'
        },
        {
            name: 'Rahul Verma',
            role: 'JEE Advanced AIR 89',
            rating: 5,
            text: 'Amazing platform! Live classes by IITians and unlimited practice papers. Cracked JEE without expensive coaching. Highly recommend! 🚀',
            location: 'Mumbai',
            exam: 'JEE 2025'
        },
        {
            name: 'Ananya Patel',
            role: 'UPSC Qualifier',
            rating: 5,
            text: 'Got ₹2L scholarship through EduBee! The study materials and current affairs section are outstanding. Life-changing platform! 💯',
            location: 'Ahmedabad',
            exam: 'UPSC 2024'
        }
    ];

    const benefits = [
        { icon: Shield, title: '100% Free Forever', desc: 'No hidden charges ever' },
        { icon: Users, title: 'Expert Faculty', desc: 'IIT/AIIMS alumni teachers' },
        { icon: Zap, title: 'AI-Powered', desc: 'Personalized learning' },
        { icon: Heart, title: 'Student-First', desc: 'Built for students' },
        { icon: TrendingUp, title: 'Track Progress', desc: 'Real-time analytics' },
        { icon: Clock, title: '24/7 Access', desc: 'Learn anytime' }
    ];

    const faqs = [
        {
            question: 'Is EduBee really 100% free?',
            answer: 'Yes! All benifits including video lectures, notes, PDFs, quizzes, and study materials are completely FREE. No hidden charges, no premium plans. Everything is accessible to everyone forever!'
        },
        {
            question: 'What courses are available?',
            answer: 'We offer comprehensive courses for NEET, JEE, UPSC, State PSC, SSC, Banking, Railways, and all school subjects (Class 6-12). New courses and content are added regularly based on student demand.'
        },
        {
            question: 'How do I access live classes?',
            answer: 'Simply sign up for free, go to the Live Classes section in your dashboard, and join scheduled sessions. All live class recordings are automatically saved and available for viewing anytime.'
        },
        {
            question: 'Can I get scholarships through EduBee?',
            answer: 'Yes! We list verified scholarships worth ₹10L+ every month. You can browse opportunities in the Scholarships section and apply directly through our platform. We also provide application guidance.'
        },
        {
            question: 'How does the AI quiz system work?',
            answer: 'Our AI-powered quiz system analyzes your performance, adapts question difficulty based on your level, provides instant feedback, and creates personalized practice sets to help you improve faster.'
        },
        {
            question: 'Do I get certificates after completing courses?',
            answer: 'Yes! Upon completing courses and achieving passing scores in assessments, you receive digital certificates that can be shared on LinkedIn and added to your resume.'
        }
    ];

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                try {
                    const userDocRef = doc(db, 'users', user.uid);
                    const userDocSnap = await getDoc(userDocRef);

                    if (userDocSnap.exists()) {
                        const userData = userDocSnap.data();
                        if (userData.role === 'student') {
                            router.replace('/home');
                            return;
                        }
                    }

                    const instructorDocRef = doc(db, 'instructors', user.uid);
                    const instructorDocSnap = await getDoc(instructorDocRef);

                    if (instructorDocSnap.exists()) {
                        const instructorData = instructorDocSnap.data();
                        if (instructorData.role === 'instructor') {
                            router.replace('/instructor');
                            return;
                        }
                    }
                } catch (error) {
                    console.error('Error checking user:', error);
                }
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, [router]);

    useEffect(() => {
        AOS.init({
            duration: 1000,
            once: false,
            mirror: true,
            easing: 'ease-out-cubic',
        });
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        if (testimonials.length > 0) {
            const interval = setInterval(() => {
                setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
            }, 5000);
            return () => clearInterval(interval);
        }
    }, [testimonials.length]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
                <div className="text-center">
                    <div className="w-20 h-20 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full animate-spin mx-auto mb-4 flex items-center justify-center">
                        <div className="w-16 h-16 bg-white rounded-full"></div>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-700">Loading...</h2>
                </div>
            </div>
        );
    }

    const handleGetStarted = async () => {
        setBtnLoading(prev => ({ ...prev, getStarted: true }));
        await new Promise(resolve => setTimeout(resolve, 300));
        router.push('/login');
    };

    const handleLogin = async () => {
        setBtnLoading(prev => ({ ...prev, login: true }));
        await new Promise(resolve => setTimeout(resolve, 300));
        router.push('/login');
    };

    const handleInstructorLogin = async () => {
        setBtnLoading(prev => ({ ...prev, instructor: true }));
        await new Promise(resolve => setTimeout(resolve, 300));
        router.push('/instructor/login');
    };

    const handleEnroll = async (index) => {
        setBtnLoading(prev => ({ ...prev, enroll: { ...prev.enroll, [index]: true } }));
        await new Promise(resolve => setTimeout(resolve, 300));
        router.push('/login');
    };

    const scrollToSection = (sectionId) => {
        const element = document.getElementById(sectionId);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
            setShowMobileMenu(false);
        }
    };

    return (
        <div className="min-h-screen bg-white overflow-x-hidden">
            <button
                onClick={handleGetStarted}
                disabled={btnLoading.getStarted}
                className="fixed bottom-8 right-8 z-50 w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-full shadow-2xl flex items-center justify-center text-white transform hover:scale-110 transition-all duration-300 animate-bounce disabled:opacity-70 disabled:cursor-not-allowed"
                title="Get Started"
            >
                {btnLoading.getStarted ? <Loader2 className="w-7 h-7 animate-spin" /> : <Rocket className="w-7 h-7" />}
            </button>

            <nav className={`fixed w-full top-0 z-40 transition-all duration-500 ${isScrolled ? 'bg-white/95 backdrop-blur-2xl shadow-2xl py-4' : 'bg-transparent py-6'}`}>
                <div className="max-w-7xl mx-auto px-4 lg:px-8">
                    <div className="flex items-center justify-between">
                        <div
                            className="flex items-center space-x-3 group cursor-pointer"
                            onClick={() => scrollToSection('hero')}
                        >
                            <div className="relative">
                                <div className="w-14 h-14 bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 rounded-2xl flex items-center justify-center shadow-xl transform group-hover:rotate-12 transition-all duration-300 overflow-hidden">
                                    <img
                                        src="/logo.png"
                                        alt="EduBee Logo"
                                        className="w-15 h-15 object-contain"
                                    />
                                </div>
                            </div>

                            <div>
                                <h1 className="text-3xl font-black bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                                    EduBee
                                </h1>
                                <p className="text-xs text-gray-600 font-bold">India's #1 Free Platform</p>
                            </div>
                        </div>

                        <div className="hidden lg:flex items-center space-x-8">
                            {[
                                { name: 'Benifits', id: 'features' },
                                { name: 'Courses', id: 'courses' },
                                { name: 'Success Stories', id: 'testimonials' },
                                { name: 'FAQ', id: 'faq' }
                            ].map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => scrollToSection(item.id)}
                                    className="text-gray-700 hover:text-blue-600 font-semibold transition-all duration-300 relative group"
                                >
                                    {item.name}
                                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-blue-600 to-purple-600 group-hover:w-full transition-all duration-300"></span>
                                </button>
                            ))}
                        </div>

                        <div className="hidden lg:flex items-center space-x-4">
                            <button
                                onClick={handleLogin}
                                disabled={btnLoading.login}
                                className="px-6 py-3 text-gray-700 hover:bg-gray-100 rounded-xl font-bold transition-all duration-300 border-2 border-gray-200 hover:border-gray-300 disabled:opacity-70 disabled:cursor-not-allowed flex items-center space-x-2"
                            >
                                {btnLoading.login && <Loader2 className="w-4 h-4 animate-spin" />}
                                <span>Login</span>
                            </button>
                            <button
                                onClick={handleGetStarted}
                                disabled={btnLoading.getStarted}
                                className="px-6 py-3 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 text-white rounded-xl font-bold shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 flex items-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {btnLoading.getStarted ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                                <span>Start Free</span>
                            </button>
                        </div>

                        <button
                            onClick={() => setShowMobileMenu(!showMobileMenu)}
                            className="lg:hidden p-3 hover:bg-gray-100 rounded-xl transition-all"
                        >
                            {showMobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </div>

                {showMobileMenu && (
                    <div className="lg:hidden bg-white/95 backdrop-blur-2xl border-t border-gray-200 shadow-2xl">
                        <div className="px-6 py-8 space-y-6">
                            {[
                                { name: 'Benifits', id: 'features' },
                                { name: 'Courses', id: 'courses' },
                                { name: 'Success Stories', id: 'testimonials' },
                                { name: 'FAQ', id: 'faq' }
                            ].map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => scrollToSection(item.id)}
                                    className="block w-full text-left text-lg font-bold text-gray-700 hover:text-blue-600 transition-all"
                                >
                                    {item.name}
                                </button>
                            ))}
                            <button
                                onClick={handleLogin}
                                disabled={btnLoading.login}
                                className="w-full px-6 py-4 text-gray-700 border-2 border-gray-200 hover:bg-gray-100 rounded-xl font-bold transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                            >
                                {btnLoading.login && <Loader2 className="w-4 h-4 animate-spin" />}
                                <span>Login</span>
                            </button>
                            <button
                                onClick={handleGetStarted}
                                disabled={btnLoading.getStarted}
                                className="w-full px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold shadow-lg disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                            >
                                {btnLoading.getStarted && <Loader2 className="w-4 h-4 animate-spin" />}
                                <span>Start Learning Free</span>
                            </button>
                        </div>
                    </div>
                )}
            </nav>

            <section id="hero" className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400/20 rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
                    <div className="absolute top-0 right-0 w-96 h-96 bg-purple-400/20 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
                    <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-pink-400/20 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000"></div>
                </div>

                <div className="relative max-w-7xl mx-auto px-4 lg:px-8 py-32">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        <div className="space-y-10" data-aos="fade-right" data-aos-duration="1200">
                            <div
                                className="inline-flex items-center space-x-3 bg-white/90 backdrop-blur-xl px-6 py-3 rounded-full shadow-2xl border border-purple-200"
                                data-aos="zoom-in"
                                data-aos-delay="200"
                            >
                                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                                <Sparkles className="w-5 h-5 text-purple-600" />
                                <span className="text-sm font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                                    50,000+ Students Learning Live
                                </span>
                            </div>

                            <div className="space-y-6">
                                <h1 className="text-6xl lg:text-8xl font-black text-gray-900 leading-tight">
                                    Master Any Exam
                                    <span className="block mt-2 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                                        100% FREE!
                                    </span>
                                </h1>
                                <p className="text-2xl lg:text-3xl text-gray-600 leading-relaxed font-medium">
                                    Complete platform with <span className="font-black text-blue-600">live classes</span>, <span className="font-black text-purple-600">study materials</span>, <span className="font-black text-pink-600">AI quizzes</span> & <span className="font-black text-green-600">₹10L+ scholarships</span> 🚀
                                </p>
                            </div>

                            <div
                                className="flex flex-wrap gap-3"
                                data-aos="fade-up"
                                data-aos-delay="400"
                            >
                                {[
                                    { icon: CheckCircle, text: '100% Free', color: 'text-green-600' },
                                    { icon: Shield, text: 'No Ads', color: 'text-blue-600' },
                                    { icon: Video, text: 'Live Classes', color: 'text-red-600' },
                                    { icon: Brain, text: 'AI-Powered', color: 'text-purple-600' }
                                ].map((item, index) => (
                                    <div
                                        key={index}
                                        className="flex items-center space-x-2 bg-white/90 backdrop-blur-xl px-5 py-3 rounded-full shadow-lg border border-gray-200 hover:scale-105 transition-all duration-300"
                                    >
                                        <item.icon className={`w-5 h-5 ${item.color}`} />
                                        <span className="text-sm font-bold text-gray-700">{item.text}</span>
                                    </div>
                                ))}
                            </div>

                            <div
                                className="flex flex-col sm:flex-row gap-5"
                                data-aos="fade-up"
                                data-aos-delay="600"
                            >
                                <button
                                    onClick={handleGetStarted}
                                    disabled={btnLoading.getStarted}
                                    className="group px-8 py-5 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 text-white rounded-2xl font-black text-xl shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-3 disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {btnLoading.getStarted ? (
                                        <Loader2 className="w-6 h-6 animate-spin" />
                                    ) : (
                                        <>
                                            <span>Start Learning Free</span>
                                            <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform duration-300" />
                                        </>
                                    )}
                                </button>
                                <button
                                    onClick={handleInstructorLogin}
                                    disabled={btnLoading.instructor}
                                    className="px-8 py-5 bg-white hover:bg-gray-50 text-gray-900 rounded-2xl font-black text-xl shadow-xl border-2 border-gray-200 hover:border-gray-300 transition-all duration-300 flex items-center justify-center space-x-3 disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {btnLoading.instructor ? (
                                        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                                    ) : (
                                        <>
                                            <Play className="w-6 h-6 text-blue-600" />
                                            <span>Become Teacher</span>
                                        </>
                                    )}
                                </button>
                            </div>

                            <div
                                className="grid grid-cols-3 gap-8 pt-8"
                                data-aos="fade-up"
                                data-aos-delay="800"
                            >
                                <div className="text-center">
                                    <div className="text-4xl font-black bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">50K+</div>
                                    <div className="text-sm font-bold text-gray-600 mt-2">Students</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-4xl font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">100+</div>
                                    <div className="text-sm font-bold text-gray-600 mt-2">Videos</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-4xl font-black bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">₹10L+</div>
                                    <div className="text-sm font-bold text-gray-600 mt-2">Scholarships</div>
                                </div>
                            </div>
                        </div>

                        <div
                            className="relative"
                            data-aos="fade-left"
                            data-aos-duration="1200"
                        >
                            <div className="relative z-10">
                                <img
                                    src="https://illustrations.popsy.co/amber/student-going-to-school.svg"
                                    alt="Student Learning"
                                    className="w-full h-auto transform hover:scale-105 transition-all duration-500"
                                />
                            </div>

                            <div
                                className="absolute -top-8 -left-8 bg-white rounded-3xl p-6 shadow-2xl border-2 border-gray-100"
                                data-aos="zoom-in"
                                data-aos-delay="1000"
                            >
                                <div className="flex items-center space-x-3">
                                    <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-teal-500 rounded-2xl flex items-center justify-center">
                                        <Trophy className="w-8 h-8 text-white" />
                                    </div>
                                    <div>
                                        <div className="text-3xl font-black text-gray-900">95%</div>
                                        <div className="text-xs font-bold text-gray-600">Success Rate</div>
                                    </div>
                                </div>
                            </div>

                            <div
                                className="absolute -bottom-8 -right-8 bg-white rounded-3xl p-6 shadow-2xl border-2 border-gray-100"
                                data-aos="zoom-in"
                                data-aos-delay="1200"
                            >
                                <div className="flex items-center space-x-3">
                                    <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center">
                                        <Video className="w-8 h-8 text-white" />
                                    </div>
                                    <div>
                                        <div className="text-3xl font-black text-gray-900">LIVE</div>
                                        <div className="text-xs font-bold text-gray-600">Classes Now</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <button
                    onClick={() => scrollToSection('features')}
                    className="absolute bottom-10 left-1/2 transform -translate-x-1/2 animate-bounce cursor-pointer hover:scale-110 transition-transform"
                >
                    <div className="w-8 h-12 border-3 border-gray-400 rounded-full flex items-start justify-center p-2">
                        <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                    </div>
                </button>
            </section>

            <section id="features" className="py-24 lg:py-36 bg-white">
                <div className="max-w-7xl mx-auto px-4 lg:px-8">
                    <div
                        className="text-center mb-20 space-y-6"
                        data-aos="fade-up"
                    >
                        <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-green-50 to-teal-50 px-6 py-3 rounded-full border border-green-200">
                            <Zap className="w-5 h-5 text-green-600" />
                            <span className="text-sm font-black text-green-600">Everything You Need</span>
                        </div>
                        <h2 className="text-5xl lg:text-7xl font-black text-gray-900">
                            All Premium Benifits
                            <span className="block mt-2 bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
                                100% FREE Forever
                            </span>
                        </h2>
                        <p className="text-2xl text-gray-600 max-w-3xl mx-auto font-medium">
                            Complete learning ecosystem worth ₹50,000/year - absolutely free! 💯
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {features.map((feature, index) => (
                            <div
                                key={index}
                                className="group relative bg-gradient-to-br from-white to-gray-50 rounded-3xl p-8 shadow-xl hover:shadow-3xl border-2 border-gray-100 hover:border-transparent transition-all duration-500 transform hover:-translate-y-4"
                                data-aos="fade-up"
                                data-aos-delay={index * 100}
                            >
                                <div className="absolute -top-3 -right-3 bg-gradient-to-r from-green-500 to-teal-500 text-white text-xs font-black px-4 py-2 rounded-full shadow-lg animate-pulse">
                                    FREE
                                </div>

                                <div className="mb-6">
                                    <img
                                        src={feature.illustration}
                                        alt={feature.title}
                                        className="w-full h-48 object-contain transform group-hover:scale-110 transition-all duration-500"
                                    />
                                </div>

                                <div className={`w-16 h-16 bg-gradient-to-r ${feature.color} rounded-2xl flex items-center justify-center mb-4 shadow-lg transform group-hover:rotate-12 transition-all duration-300`}>
                                    <feature.icon className="w-8 h-8 text-white" />
                                </div>

                                <h3 className="text-2xl font-black text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
                                    {feature.title}
                                </h3>
                                <p className="text-gray-600 leading-relaxed mb-4">
                                    {feature.description}
                                </p>

                                <div className="flex items-center text-blue-600 font-bold opacity-0 group-hover:opacity-100 transition-all duration-300">
                                    <span className="text-sm">Explore Now</span>
                                    <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-2 transition-transform" />
                                </div>

                                <div className={`absolute inset-0 rounded-3xl bg-gradient-to-r ${feature.color} opacity-0 group-hover:opacity-100 transition-all duration-500 -z-10 blur-xl`}></div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section id="courses" className="py-24 lg:py-36 bg-gradient-to-br from-gray-50 to-blue-50">
                <div className="max-w-7xl mx-auto px-4 lg:px-8">
                    <div
                        className="text-center mb-20 space-y-6"
                        data-aos="fade-up"
                    >
                        <h2 className="text-5xl lg:text-7xl font-black text-gray-900">
                            Popular <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Courses</span>
                        </h2>
                        <p className="text-2xl text-gray-600">
                            Join thousands of successful students
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {courses.map((course, index) => (
                            <div
                                key={index}
                                className="group bg-white rounded-3xl overflow-hidden shadow-xl hover:shadow-3xl transition-all duration-500 transform hover:-translate-y-4"
                                data-aos="fade-up"
                                data-aos-delay={index * 100}
                            >
                                <div className="relative p-8 bg-gradient-to-br from-blue-50 to-purple-50">
                                    <div className="absolute top-4 right-4 bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs font-black px-4 py-2 rounded-full">
                                        {course.badge}
                                    </div>
                                    <img
                                        src={course.image}
                                        alt={course.title}
                                        className="w-full h-48 object-contain transform group-hover:scale-110 transition-all duration-500"
                                    />
                                </div>
                                <div className="p-6">
                                    <h3 className="text-2xl font-black text-gray-900 mb-3">{course.title}</h3>
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center space-x-1">
                                            <Star className="w-5 h-5 text-yellow-400 fill-current" />
                                            <span className="font-bold text-gray-700">{course.rating}</span>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <Users className="w-5 h-5 text-gray-500" />
                                            <span className="font-bold text-gray-700">{course.students}</span>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleEnroll(index)}
                                        disabled={btnLoading.enroll[index]}
                                        className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-3 rounded-xl transition-all duration-300 transform group-hover:scale-105 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                                    >
                                        {btnLoading.enroll[index] ? (
                                            <>
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                <span>Loading...</span>
                                            </>
                                        ) : (
                                            <span>Enroll Free</span>
                                        )}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="py-24 lg:py-36 bg-white">
                <div className="max-w-7xl mx-auto px-4 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-20 items-center">
                        <div data-aos="fade-right">
                            <img
                                src="https://illustrations.popsy.co/amber/home-office.svg"
                                alt="Why Choose EduBee"
                                className="w-full h-auto"
                            />
                        </div>

                        <div className="space-y-8" data-aos="fade-left">
                            <h2 className="text-5xl font-black text-gray-900">
                                Why 50,000+ Students Choose <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">EduBee</span>
                            </h2>

                            <div className="grid grid-cols-2 gap-6">
                                {benefits.map((benefit, index) => (
                                    <div
                                        key={index}
                                        className="bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl p-6 hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                                        data-aos="fade-up"
                                        data-aos-delay={index * 100}
                                    >
                                        <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center mb-4">
                                            <benefit.icon className="w-6 h-6 text-white" />
                                        </div>
                                        <h3 className="text-lg font-black text-gray-900 mb-2">{benefit.title}</h3>
                                        <p className="text-sm text-gray-600">{benefit.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section id="testimonials" className="py-24 lg:py-36 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
                <div className="max-w-7xl mx-auto px-4 lg:px-8">
                    <div className="text-center mb-20" data-aos="fade-up">
                        <h2 className="text-5xl lg:text-7xl font-black text-white mb-6">
                            Success Stories
                        </h2>
                        <p className="text-2xl text-white/90">
                            Real students, real results! 🎉
                        </p>
                    </div>

                    <div className="relative max-w-5xl mx-auto">
                        <div className="bg-white/95 backdrop-blur-2xl rounded-3xl p-8 lg:p-16 shadow-3xl" data-aos="zoom-in">
                            <div className="flex justify-center mb-8">
                                {[...Array(testimonials[activeTestimonial].rating)].map((_, i) => (
                                    <Star key={i} className="w-8 h-8 text-yellow-400 fill-current" />
                                ))}
                            </div>

                            <p className="text-2xl lg:text-3xl text-gray-700 text-center mb-10 leading-relaxed font-medium">
                                "{testimonials[activeTestimonial].text}"
                            </p>

                            <div className="flex items-center justify-center space-x-6">
                                <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-3xl font-black">
                                    {testimonials[activeTestimonial].name[0]}
                                </div>
                                <div className="text-left">
                                    <div className="font-black text-xl text-gray-900">
                                        {testimonials[activeTestimonial].name}
                                    </div>
                                    <div className="text-blue-600 font-bold">
                                        {testimonials[activeTestimonial].role}
                                    </div>
                                    <div className="text-sm text-gray-600 flex items-center space-x-2">
                                        <MapPin className="w-4 h-4" />
                                        <span>{testimonials[activeTestimonial].location}</span>
                                        <span>•</span>
                                        <span>{testimonials[activeTestimonial].exam}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-center space-x-3 mt-10">
                            {testimonials.map((_, index) => (
                                <button
                                    key={index}
                                    onClick={() => setActiveTestimonial(index)}
                                    className={`h-3 rounded-full transition-all duration-300 ${index === activeTestimonial
                                        ? 'bg-white w-12'
                                        : 'bg-white/40 w-3 hover:bg-white/60'
                                        }`}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <section id="faq" className="py-24 lg:py-36 bg-white">
                <div className="max-w-4xl mx-auto px-4 lg:px-8">
                    <div
                        className="text-center mb-20 space-y-6"
                        data-aos="fade-up"
                    >
                        <h2 className="text-5xl lg:text-7xl font-black text-gray-900">
                            Frequently Asked <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Questions</span>
                        </h2>
                        <p className="text-2xl text-gray-600">
                            Got questions? We've got answers! 💡
                        </p>
                    </div>

                    <div className="space-y-4">
                        {faqs.map((faq, index) => (
                            <div
                                key={index}
                                className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300"
                                data-aos="fade-up"
                                data-aos-delay={index * 50}
                            >
                                <button
                                    onClick={() => setActiveFaq(activeFaq === index ? null : index)}
                                    className="w-full flex items-center justify-between p-6 text-left"
                                >
                                    <h3 className="text-lg font-black text-gray-900 pr-4">
                                        {faq.question}
                                    </h3>
                                    <ChevronRight
                                        className={`w-6 h-6 text-gray-400 flex-shrink-0 transition-transform duration-300 ${activeFaq === index ? 'rotate-90' : ''
                                            }`}
                                    />
                                </button>

                                <div
                                    className={`overflow-hidden transition-all duration-300 ${activeFaq === index ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                                        }`}
                                >
                                    <p className="px-6 pb-6 text-gray-600 leading-relaxed">
                                        {faq.answer}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="py-32 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 relative overflow-hidden">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiPjxjaXJjbGUgY3g9IjUiIGN5PSI1IiByPSIyIi8+PC9nPjwvZz48L3N2Zz4=')]"></div>
                </div>

                <div
                    className="relative max-w-5xl mx-auto px-4 lg:px-8 text-center space-y-12"
                    data-aos="zoom-in"
                >
                    <div className="space-y-6">
                        <h2 className="text-6xl lg:text-8xl font-black text-white leading-tight">
                            Ready to Start Your Journey?
                        </h2>
                        <p className="text-3xl text-white/90 font-medium">
                            Join 50,000+ students achieving their dreams! 🚀
                        </p>
                    </div>

                    <button
                        onClick={handleGetStarted}
                        disabled={btnLoading.getStarted}
                        className="px-16 py-7 bg-white hover:bg-gray-100 text-blue-600 rounded-2xl font-black text-2xl shadow-3xl hover:shadow-4xl transition-all duration-300 transform hover:scale-110 inline-flex items-center space-x-4 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {btnLoading.getStarted ? (
                            <Loader2 className="w-8 h-8 animate-spin" />
                        ) : (
                            <>
                                <span>Start Learning Free</span>
                                <Rocket className="w-8 h-8" />
                            </>
                        )}
                    </button>

                    <div className="flex flex-wrap items-center justify-center gap-6 text-white/80 text-sm font-bold">
                        {['No Credit Card', '100% Free Forever', 'Cancel Anytime'].map((item, index) => (
                            <div key={index} className="flex items-center space-x-2">
                                <Check className="w-5 h-5" />
                                <span>{item}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white py-16 relative overflow-hidden">
                <div className="absolute inset-0 opacity-5 pointer-events-none">
                    <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500 rounded-full blur-2xl"></div>
                    <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500 rounded-full blur-2xl"></div>
                </div>

                <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
                    <div className="grid md:grid-cols-4 gap-12 mb-12">
                        <div className="space-y-6">
                            <div className="flex items-center space-x-3 group">
                                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110">
                                    <BookOpen className="w-8 h-8 text-white" />
                                </div>
                                <h3 className="text-3xl font-black bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                                    EduBee
                                </h3>
                            </div>

                            <p className="text-gray-400 leading-relaxed text-base">
                                India's most loved free learning platform. Empowering millions of students to achieve their dreams through quality education.
                            </p>

                            <div className="pt-4">
                                <h4 className="text-sm font-bold text-gray-300 mb-4 uppercase tracking-wider">Connect With Us</h4>
                                <div className="flex flex-wrap gap-3">
                                    <a
                                        href="https://facebook.com"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-11 h-11 bg-gray-800/80 rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-110 hover:bg-blue-600 shadow-lg"
                                    >
                                        <Facebook className="w-5 h-5" />
                                    </a>
                                    <a
                                        href="https://instagram.com"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-11 h-11 bg-gray-800/80 rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-110 hover:bg-gradient-to-br hover:from-pink-500 hover:to-orange-500 shadow-lg"
                                    >
                                        <Instagram className="w-5 h-5" />
                                    </a>
                                    <a
                                        href="https://youtube.com"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-11 h-11 bg-gray-800/80 rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-110 hover:bg-red-600 shadow-lg"
                                    >
                                        <Youtube className="w-5 h-5" />
                                    </a>
                                    <a
                                        href="https://twitter.com"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-11 h-11 bg-gray-800/80 rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-110 hover:bg-sky-500 shadow-lg"
                                    >
                                        <Twitter className="w-5 h-5" />
                                    </a>
                                    <a
                                        href="https://linkedin.com"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-11 h-11 bg-gray-800/80 rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-110 hover:bg-blue-700 shadow-lg"
                                    >
                                        <Linkedin className="w-5 h-5" />
                                    </a>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h4 className="font-black text-lg mb-6 text-white border-l-4 border-blue-500 pl-3">Resources</h4>
                            <ul className="space-y-3">
                                <li>
                                    <a href="/live-classes" className="text-gray-400 hover:text-white transition-all duration-200 inline-flex items-center group">
                                        <span className="inline-block w-1.5 h-1.5 bg-blue-500 rounded-full mr-2 transition-all duration-200 group-hover:w-3"></span>
                                        Live Classes
                                    </a>
                                </li>
                                <li>
                                    <a href="/notes" className="text-gray-400 hover:text-white transition-all duration-200 inline-flex items-center group">
                                        <span className="inline-block w-1.5 h-1.5 bg-blue-500 rounded-full mr-2 transition-all duration-200 group-hover:w-3"></span>
                                        Study Notes
                                    </a>
                                </li>
                                <li>
                                    <a href="/quizzes" className="text-gray-400 hover:text-white transition-all duration-200 inline-flex items-center group">
                                        <span className="inline-block w-1.5 h-1.5 bg-blue-500 rounded-full mr-2 transition-all duration-200 group-hover:w-3"></span>
                                        Practice Quizzes
                                    </a>
                                </li>
                                <li>
                                    <a href="/papers" className="text-gray-400 hover:text-white transition-all duration-200 inline-flex items-center group">
                                        <span className="inline-block w-1.5 h-1.5 bg-blue-500 rounded-full mr-2 transition-all duration-200 group-hover:w-3"></span>
                                        Previous Papers
                                    </a>
                                </li>
                                <li>
                                    <a href="/scholarships" className="text-gray-400 hover:text-white transition-all duration-200 inline-flex items-center group">
                                        <span className="inline-block w-1.5 h-1.5 bg-blue-500 rounded-full mr-2 transition-all duration-200 group-hover:w-3"></span>
                                        Scholarships
                                    </a>
                                </li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="font-black text-lg mb-6 text-white border-l-4 border-purple-500 pl-3">Company</h4>
                            <ul className="space-y-3">
                                <li>
                                    <a href="/about" className="text-gray-400 hover:text-white transition-all duration-200 inline-flex items-center group">
                                        <span className="inline-block w-1.5 h-1.5 bg-purple-500 rounded-full mr-2 transition-all duration-200 group-hover:w-3"></span>
                                        About Us
                                    </a>
                                </li>
                                <li>
                                    <a href="/contact" className="text-gray-400 hover:text-white transition-all duration-200 inline-flex items-center group">
                                        <span className="inline-block w-1.5 h-1.5 bg-purple-500 rounded-full mr-2 transition-all duration-200 group-hover:w-3"></span>
                                        Contact Support
                                    </a>
                                </li>
                                <li>
                                    <a href="/privacy" className="text-gray-400 hover:text-white transition-all duration-200 inline-flex items-center group">
                                        <span className="inline-block w-1.5 h-1.5 bg-purple-500 rounded-full mr-2 transition-all duration-200 group-hover:w-3"></span>
                                        Privacy Policy
                                    </a>
                                </li>
                                <li>
                                    <a href="/terms" className="text-gray-400 hover:text-white transition-all duration-200 inline-flex items-center group">
                                        <span className="inline-block w-1.5 h-1.5 bg-purple-500 rounded-full mr-2 transition-all duration-200 group-hover:w-3"></span>
                                        Terms of Service
                                    </a>
                                </li>
                                <li>
                                    <a href="/careers" className="text-gray-400 hover:text-white transition-all duration-200 inline-flex items-center group">
                                        <span className="inline-block w-1.5 h-1.5 bg-purple-500 rounded-full mr-2 transition-all duration-200 group-hover:w-3"></span>
                                        Careers
                                    </a>
                                </li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="font-black text-lg mb-6 text-white border-l-4 border-green-500 pl-3">Get the App</h4>
                            <div className="space-y-4">
                                <a
                                    href="/EduBee.apk"
                                    download
                                    className="block transition-transform duration-200 hover:scale-105"
                                >
                                    <div className="bg-black hover:bg-gray-900 rounded-xl p-1 shadow-lg transition-colors duration-200">
                                        <img
                                            src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg"
                                            alt="Get it on Google Play"
                                            className="w-full h-auto"
                                        />
                                    </div>
                                </a>

                                <a
                                    href="/comingsoon"
                                    className="block transition-transform duration-200 hover:scale-105 relative"
                                >
                                    <div className="bg-black hover:bg-gray-900 rounded-xl p-1 shadow-lg transition-colors duration-200 relative overflow-hidden">
                                        <img
                                            src="https://upload.wikimedia.org/wikipedia/commons/3/3c/Download_on_the_App_Store_Badge.svg"
                                            alt="Download on the App Store"
                                            className="w-full h-auto opacity-60"
                                        />
                                        <div className="absolute inset-0 flex items-center justify-center pointer-events-block">
                                            <span className="text-white font-bold text-sm bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 rounded-lg shadow-lg">
                                                Coming Soon
                                            </span>
                                        </div>
                                    </div>
                                </a>
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-gray-700 pt-10 pb-8 mb-8">
                        <div className="max-w-2xl mx-auto text-center">
                            <h4 className="text-2xl font-bold mb-3 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                                Stay Updated
                            </h4>
                            <p className="text-gray-400 mb-6">Subscribe to our newsletter for the latest courses and updates</p>
                            <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                                <input
                                    type="email"
                                    placeholder="Enter your email"
                                    className="flex-1 px-5 py-3 bg-gray-800 border border-gray-700 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-white placeholder-gray-500 transition-colors duration-200"
                                />
                                <button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold px-8 py-3 rounded-xl transition-transform duration-200 hover:scale-105 active:scale-95 shadow-lg">
                                    Subscribe
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
                        <div className="flex flex-col md:flex-row items-center gap-2 text-gray-400 text-sm">
                            <p className="flex items-center gap-2">
                                © 2025 EduBee. Made with
                                <span className="text-red-500 animate-pulse">❤️</span>
                                for Students of India
                                <span className="text-lg">🇮🇳</span>
                            </p>
                        </div>

                        <div className="flex items-center space-x-6 text-sm">
                            <a href="/privacy" className="text-gray-400 hover:text-white transition-colors duration-200 hover:underline">
                                Privacy Policy
                            </a>
                            <span className="text-gray-700">•</span>
                            <a href="/terms" className="text-gray-400 hover:text-white transition-colors duration-200 hover:underline">
                                Terms of Service
                            </a>
                            <span className="text-gray-700">•</span>
                        </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-gray-800 flex flex-wrap items-center justify-center gap-8 text-gray-500 text-xs">
                        <div className="flex items-center gap-2">
                            <Shield className="w-4 h-4" />
                            <span>SSL Secured</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Users className="w-4 h-4" />
                            <span>Data Protected</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Award className="w-4 h-4" />
                            <span>ISO Certified</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Users className="w-4 h-4" />
                            <span>1M+ Happy Students</span>
                        </div>
                    </div>
                </div>
            </footer>

            <style jsx>{`
                @keyframes blob {
                    0%, 100% { transform: translate(0, 0) scale(1); }
                    25% { transform: translate(20px, -20px) scale(1.1); }
                    50% { transform: translate(-20px, 20px) scale(0.9); }
                    75% { transform: translate(20px, 20px) scale(1.05); }
                }
                .animate-blob { animation: blob 7s infinite; }
                .animation-delay-2000 { animation-delay: 2s; }
                .animation-delay-4000 { animation-delay: 4s; }
            `}</style>
        </div>
    );
}
