'use client'
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AOS from 'aos';
import 'aos/dist/aos.css';
import {
    BookOpen, Heart, Users, Award, Target, Zap,
    Globe, Shield, TrendingUp, Sparkles, Star,
    ArrowLeft, CheckCircle, Rocket, Brain, Video,
    MessageCircle, Clock, Mail, Phone, MapPin,
    Linkedin, Twitter, Instagram, Youtube, Facebook
} from 'lucide-react';

export default function About() {
    const router = useRouter();

    useEffect(() => {
        AOS.init({
            duration: 1000,
            once: false,
            mirror: true,
            easing: 'ease-out-cubic',
        });
    }, []);

    const stats = [
        { number: '500+', label: 'Active Students', icon: Users, color: 'from-blue-500 to-cyan-500' },
        { number: '10+', label: 'Expert Teachers', icon: Award, color: 'from-purple-500 to-pink-500' },
        { number: '50+', label: 'Free Courses', icon: BookOpen, color: 'from-green-500 to-teal-500' },
        { number: '100%', label: 'Free Forever', icon: Shield, color: 'from-red-500 to-pink-500' }
    ];

    const values = [
        {
            icon: Heart,
            title: 'Student First',
            description: 'Every decision we make puts students at the center. Your success is our mission.',
            color: 'from-red-500 to-pink-500'
        },
        {
            icon: Shield,
            title: '100% Free Forever',
            description: 'Quality education should be accessible to everyone, without any barriers.',
            color: 'from-blue-500 to-cyan-500'
        },
        {
            icon: Zap,
            title: 'Innovation First',
            description: 'We use cutting-edge AI and technology to make learning more effective.',
            color: 'from-purple-500 to-pink-500'
        },
        {
            icon: Globe,
            title: 'Inclusive Learning',
            description: 'Education for everyone, from villages to cities, in every language.',
            color: 'from-green-500 to-teal-500'
        }
    ];

    const team = [
        {
            name: 'Er. Pravin Kumar',
            role: 'Founder & CEO',
            image: 'https://res.cloudinary.com/dfqnutgoz/image/upload/v1759642752/IMG_20251004_131123_fhqtq1.jpg',
            bio: 'SMCET with 15+ years in EdTech',
            social: { linkedin: '#', twitter: '#' }
        },
        {
            name: 'Dilkhush Bairwa',
            role: 'Chief Academic Officer',
            image: 'https://incredible-moccasin-im4xdsvpx9.edgeone.app/IMG-20250716-WA0011~2.jpg',
            bio: 'Best Educater For Free Students',
            social: { linkedin: '#', twitter: '#' }
        },
        {
            name: 'Amit Patel',
            role: 'Head of Technology',
            image: 'https://illustrations.popsy.co/amber/man-coding.svg',
            bio: 'Ex-Google engineer specializing in AI/ML',
            social: { linkedin: '#', twitter: '#' }
        },
        {
            name: 'Ananya Singh',
            role: 'Head of Content',
            image: 'https://illustrations.popsy.co/amber/woman-writing.svg',
            bio: 'UPSC topper, creates engaging study materials',
            social: { linkedin: '#', twitter: '#' }
        }
    ];

    const milestones = [
        { 
            year: 'Jan 2025', 
            title: 'EduBee Founded', 
            description: 'Started our journey to democratize education in India with a vision to make learning free for all' 
        },
        { 
            year: 'Mar 2025', 
            title: '5K Students', 
            description: 'Reached our first 5,000 students milestone within just 2 months of launch' 
        },
        { 
            year: 'Jun 2025', 
            title: 'AI Integration', 
            description: 'Launched AI-powered personalized learning and adaptive quiz system' 
        },
        { 
            year: 'Sep 2025', 
            title: '25K Students', 
            description: 'Community grew to 25,000+ active learners across India' 
        },
        { 
            year: 'Oct 2025', 
            title: '50K Milestone', 
            description: 'Celebrating 50,000+ students and launching scholarship program worth ₹10L+' 
        },
        { 
            year: '2026 Goal', 
            title: 'Going Global', 
            description: 'Planning to expand internationally and reach 1 million students' 
        }
    ];

    return (
        <div className="min-h-screen bg-white overflow-x-hidden">
            {/* Back Button - Fully Responsive */}
            <button
                onClick={() => router.push('/')}
                className="fixed top-4 left-4 sm:top-6 sm:left-6 z-50 flex items-center space-x-2 bg-white/90 backdrop-blur-xl px-3 py-2 sm:px-4 sm:py-3 rounded-full shadow-2xl border border-gray-200 hover:bg-gray-50 transition-all duration-300 group"
            >
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700 group-hover:-translate-x-1 transition-transform" />
                <span className="font-bold text-sm sm:text-base text-gray-700">Back</span>
            </button>

            {/* Hero Section - Fully Responsive */}
            <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
                {/* Animated Background */}
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute top-0 left-0 w-64 h-64 sm:w-96 sm:h-96 bg-blue-400/20 rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
                    <div className="absolute top-0 right-0 w-64 h-64 sm:w-96 sm:h-96 bg-purple-400/20 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
                    <div className="absolute bottom-0 left-1/2 w-64 h-64 sm:w-96 sm:h-96 bg-pink-400/20 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000"></div>
                </div>

                <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 items-center">
                        {/* Left Content */}
                        <div className="space-y-4 sm:space-y-6 lg:space-y-8 text-center lg:text-left" data-aos="fade-right">
                            <div className="inline-flex items-center space-x-2 bg-white/90 backdrop-blur-xl px-4 sm:px-6 py-2 sm:py-3 rounded-full shadow-lg border border-purple-200">
                                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />
                                <span className="text-xs sm:text-sm font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                                    About EduBee
                                </span>
                            </div>

                            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-black text-gray-900 leading-tight">
                                Empowering
                                <span className="block mt-2 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                                    Every Student
                                </span>
                            </h1>

                            <p className="text-base sm:text-xl md:text-2xl lg:text-3xl text-gray-600 leading-relaxed font-medium px-4 lg:px-0">
                                We're on a mission to make <span className="font-black text-blue-600">quality education</span> accessible to <span className="font-black text-purple-600">every student</span> in India, regardless of their background or location. 🚀
                            </p>

                            <div className="flex flex-wrap justify-center lg:justify-start gap-2 sm:gap-3">
                                {[
                                    { icon: CheckCircle, text: '100% Free' },
                                    { icon: Users, text: '50K+ Students' },
                                    { icon: Award, text: 'Launched 2025' }
                                ].map((item, index) => (
                                    <div
                                        key={index}
                                        className="flex items-center space-x-2 bg-white/90 backdrop-blur-xl px-3 sm:px-5 py-2 sm:py-3 rounded-full shadow-lg border border-gray-200"
                                    >
                                        <item.icon className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                                        <span className="text-xs sm:text-sm font-bold text-gray-700">{item.text}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Right Illustration */}
                        <div className="relative mt-8 lg:mt-0" data-aos="fade-left">
                            <img
                                src="https://res.cloudinary.com/dfqnutgoz/image/upload/v1759642752/IMG_20251004_131123_fhqtq1.jpg"
                                alt="About Us"
                                className="w-full h-auto max-w-md mx-auto lg:max-w-full rounded-3xl shadow-2xl transform hover:scale-105 transition-all duration-500"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats Section - Fully Responsive */}
            <section className="py-12 sm:py-16 lg:py-24 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
                        {stats.map((stat, index) => (
                            <div
                                key={index}
                                className="text-center"
                                data-aos="zoom-in"
                                data-aos-delay={index * 100}
                            >
                                <div className={`w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 bg-gradient-to-r ${stat.color} rounded-2xl sm:rounded-3xl flex items-center justify-center mx-auto mb-3 sm:mb-4 lg:mb-6 shadow-2xl`}>
                                    <stat.icon className="w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 text-white" />
                                </div>
                                <div className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-black text-white mb-2 sm:mb-3">
                                    {stat.number}
                                </div>
                                <div className="text-sm sm:text-base lg:text-xl text-white/90 font-bold px-2">
                                    {stat.label}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Our Story Section - Fully Responsive */}
            <section className="py-12 sm:py-16 lg:py-24 xl:py-36 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-20 items-center">
                        <div className="space-y-4 sm:space-y-6 lg:space-y-8" data-aos="fade-right">
                            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-gray-900 text-center lg:text-left">
                                Our <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Story</span>
                            </h2>

                            <div className="space-y-4 sm:space-y-6 text-base sm:text-lg text-gray-600 leading-relaxed">
                                <p>
                                    EduBee was born in <span className="font-bold text-gray-900">January 2025</span> from a simple yet powerful belief: <span className="font-bold text-gray-900">every student deserves access to quality education</span>, regardless of their financial situation or geographic location.
                                </p>

                                <p>
                                    Founded by a group of passionate IIT and AIIMS alumni, we witnessed firsthand how expensive coaching centers and limited resources prevented talented students from reaching their full potential. We knew we had to change this immediately.
                                </p>

                                <p>
                                    In just <span className="font-bold text-blue-600">10 months</span>, EduBee has grown to serve over <span className="font-bold text-blue-600">50,000 students</span> across India, offering completely free access to live classes, study materials, AI-powered quizzes, and career guidance.
                                </p>

                                <p>
                                    But we're just getting started. Our vision for 2026 is to reach <span className="font-bold text-purple-600">1 million students</span> and become India's largest free education platform, empowering young minds to achieve their dreams. 🌟
                                </p>
                            </div>
                        </div>

                        <div className="mt-8 lg:mt-0" data-aos="fade-left">
                            <img
                                src="https://res.cloudinary.com/dynzrbflv/image/upload/v1759765850/f0mpk5omxiliojmtnhnu.png"
                                alt="Our Story"
                                className="w-full h-auto rounded-3xl shadow-2xl"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Our Values - Fully Responsive */}
            <section className="py-12 sm:py-16 lg:py-24 xl:py-36 bg-gradient-to-br from-gray-50 to-blue-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-10 sm:mb-16 lg:mb-20" data-aos="fade-up">
                        <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-gray-900 mb-4 sm:mb-6">
                            Our <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Core Values</span>
                        </h2>
                        <p className="text-lg sm:text-xl lg:text-2xl text-gray-600 max-w-3xl mx-auto px-4">
                            The principles that guide everything we do
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
                        {values.map((value, index) => (
                            <div
                                key={index}
                                className="group bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-xl hover:shadow-3xl border-2 border-gray-100 hover:border-transparent transition-all duration-500 transform hover:-translate-y-2 sm:hover:-translate-y-4"
                                data-aos="fade-up"
                                data-aos-delay={index * 100}
                            >
                                <div className={`w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-r ${value.color} rounded-2xl sm:rounded-3xl flex items-center justify-center mb-4 sm:mb-6 shadow-lg transform group-hover:scale-110 group-hover:rotate-12 transition-all duration-300`}>
                                    <value.icon className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                                </div>

                                <h3 className="text-xl sm:text-2xl font-black text-gray-900 mb-3 sm:mb-4 group-hover:text-blue-600 transition-colors">
                                    {value.title}
                                </h3>

                                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                                    {value.description}
                                </p>

                                <div className={`absolute inset-0 rounded-2xl sm:rounded-3xl bg-gradient-to-r ${value.color} opacity-0 group-hover:opacity-100 transition-all duration-500 -z-10 blur-xl`}></div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Timeline Section - Fully Responsive */}
            <section className="py-12 sm:py-16 lg:py-24 xl:py-36 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-10 sm:mb-16 lg:mb-20" data-aos="fade-up">
                        <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-gray-900 mb-4 sm:mb-6">
                            Our <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Journey</span>
                        </h2>
                        <p className="text-lg sm:text-xl lg:text-2xl text-gray-600 px-4">
                            From startup to 50K+ students in 2025
                        </p>
                    </div>

                    <div className="relative">
                        {/* Timeline Line - Hidden on Mobile */}
                        <div className="hidden lg:block absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-gradient-to-b from-blue-600 via-purple-600 to-pink-600"></div>

                        {/* Mobile Timeline Line */}
                        <div className="lg:hidden absolute left-4 sm:left-8 top-0 w-1 h-full bg-gradient-to-b from-blue-600 via-purple-600 to-pink-600"></div>

                        <div className="space-y-8 sm:space-y-12 lg:space-y-16">
                            {milestones.map((milestone, index) => (
                                <div
                                    key={index}
                                    className={`flex items-start lg:items-center ${index % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'} relative`}
                                    data-aos={index % 2 === 0 ? 'fade-right' : 'fade-left'}
                                >
                                    {/* Mobile Layout */}
                                    <div className="flex lg:hidden items-start space-x-4 sm:space-x-6">
                                        <div className="flex-shrink-0 w-8 h-8 sm:w-12 sm:h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center shadow-xl z-10">
                                            <Star className="w-4 h-4 sm:w-6 sm:h-6 text-white fill-current" />
                                        </div>
                                        <div className="flex-1 bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 shadow-xl border-2 border-gray-100 hover:shadow-3xl transition-all duration-300">
                                            <div className="text-2xl sm:text-3xl lg:text-5xl font-black bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2 sm:mb-4">
                                                {milestone.year}
                                            </div>
                                            <h3 className="text-lg sm:text-xl lg:text-2xl font-black text-gray-900 mb-2 sm:mb-3">
                                                {milestone.title}
                                            </h3>
                                            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                                                {milestone.description}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Desktop Layout */}
                                    <div className={`hidden lg:flex flex-1 ${index % 2 === 0 ? 'pr-16 justify-end' : 'pl-16'}`}>
                                        <div className="w-full bg-white rounded-3xl p-8 shadow-xl border-2 border-gray-100 hover:shadow-3xl transition-all duration-300">
                                            <div className={`${index % 2 === 0 ? 'text-right' : 'text-left'}`}>
                                                <div className="text-5xl font-black bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
                                                    {milestone.year}
                                                </div>
                                                <h3 className="text-2xl font-black text-gray-900 mb-3">
                                                    {milestone.title}
                                                </h3>
                                                <p className="text-gray-600 leading-relaxed">
                                                    {milestone.description}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="hidden lg:flex w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full items-center justify-center shadow-2xl z-10">
                                        <Star className="w-8 h-8 text-white fill-current" />
                                    </div>

                                    <div className="hidden lg:block flex-1"></div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Team Section - Fully Responsive */}
            <section className="py-12 sm:py-16 lg:py-24 xl:py-36 bg-gradient-to-br from-gray-50 to-purple-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-10 sm:mb-16 lg:mb-20" data-aos="fade-up">
                        <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-gray-900 mb-4 sm:mb-6">
                            Meet Our <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Team</span>
                        </h2>
                        <p className="text-lg sm:text-xl lg:text-2xl text-gray-600 px-4">
                            Passionate educators and innovators
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
                        {team.map((member, index) => (
                            <div
                                key={index}
                                className="group bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl hover:shadow-3xl transition-all duration-500 transform hover:-translate-y-2 sm:hover:-translate-y-4"
                                data-aos="zoom-in"
                                data-aos-delay={index * 100}
                            >
                                <div className="relative h-48 sm:h-56 lg:h-64 bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-6 sm:p-8">
                                    <img
                                        src={member.image}
                                        alt={member.name}
                                        className="w-full h-full object-contain transform group-hover:scale-110 transition-transform duration-500"
                                    />
                                </div>

                                <div className="p-4 sm:p-6">
                                    <h3 className="text-lg sm:text-xl font-black text-gray-900 mb-2">
                                        {member.name}
                                    </h3>
                                    <p className="text-sm sm:text-base text-purple-600 font-bold mb-2 sm:mb-3">
                                        {member.role}
                                    </p>
                                    <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4">
                                        {member.bio}
                                    </p>

                                    <div className="flex items-center space-x-3">
                                        <a
                                            href={member.social.linkedin}
                                            className="w-9 h-9 sm:w-10 sm:h-10 bg-blue-100 hover:bg-blue-600 rounded-xl flex items-center justify-center transition-all duration-300 group/icon"
                                        >
                                            <Linkedin className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 group-hover/icon:text-white" />
                                        </a>
                                        <a
                                            href={member.social.twitter}
                                            className="w-9 h-9 sm:w-10 sm:h-10 bg-sky-100 hover:bg-sky-500 rounded-xl flex items-center justify-center transition-all duration-300 group/icon"
                                        >
                                            <Twitter className="w-4 h-4 sm:w-5 sm:h-5 text-sky-500 group-hover/icon:text-white" />
                                        </a>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section - Fully Responsive */}
            <section className="py-16 sm:py-24 lg:py-32 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 relative overflow-hidden">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiPjxjaXJjbGUgY3g9IjUiIGN5PSI1IiByPSIyIi8+PC9nPjwvZz48L3N2Zz4=')]"></div>
                </div>

                <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 sm:space-y-8 lg:space-y-12" data-aos="zoom-in">
                    <div className="space-y-4 sm:space-y-6">
                        <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-black text-white leading-tight">
                            Join Our Mission
                        </h2>
                        <p className="text-xl sm:text-2xl lg:text-3xl text-white/90 font-medium px-4">
                            Help us democratize education for every student in India! 🇮🇳
                        </p>
                    </div>

                    <button
                        onClick={() => router.push('/login')}
                        className="px-8 sm:px-12 lg:px-16 py-4 sm:py-5 lg:py-7 bg-white hover:bg-gray-100 text-blue-600 rounded-xl sm:rounded-2xl font-black text-lg sm:text-xl lg:text-2xl shadow-3xl hover:shadow-4xl transition-all duration-300 transform hover:scale-105 lg:hover:scale-110 inline-flex items-center space-x-2 sm:space-x-4"
                    >
                        <span>Get Started Free</span>
                        <Rocket className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8" />
                    </button>
                </div>
            </section>

            {/* Contact Section - Fully Responsive */}
            <section className="py-12 sm:py-16 lg:py-24 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-10 sm:mb-16" data-aos="fade-up">
                        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 mb-4 sm:mb-6">
                            Get In <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Touch</span>
                        </h2>
                        <p className="text-lg sm:text-xl text-gray-600">
                            We'd love to hear from you
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
                        {[
                            { icon: Mail, title: 'Email Us', value: 'mailto:edubee@proton.me', color: 'from-blue-500 to-cyan-500' },
                            { icon: Phone, title: 'Call Us', value: '+91 9783761084', color: 'from-green-500 to-teal-500' },
                            { icon: MapPin, title: 'Visit Us', value: 'Bundi Rajasthan, India', color: 'from-purple-500 to-pink-500' }
                        ].map((contact, index) => (
                            <div 
                                key={index}
                                className="bg-gradient-to-br from-white to-gray-50 rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-xl hover:shadow-3xl transition-all duration-300 text-center"
                                data-aos="fade-up"
                                data-aos-delay={index * 100}
                            >
                                <div className={`w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r ${contact.color} rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6`}>
                                    <contact.icon className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                                </div>
                                <h3 className="text-lg sm:text-xl font-black text-gray-900 mb-2 sm:mb-3">{contact.title}</h3>
                                <p className="text-sm sm:text-base text-gray-600 font-medium break-words">{contact.value}</p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 sm:mt-12 flex flex-wrap justify-center gap-3 sm:gap-4">
                        {[Facebook, Instagram, Youtube, Twitter, Linkedin].map((Social, index) => (
                            <a
                                key={index}
                                href="#"
                                className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 rounded-xl sm:rounded-2xl flex items-center justify-center transition-all duration-300 transform hover:scale-110"
                            >
                                <Social className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 text-white" />
                            </a>
                        ))}
                    </div>
                </div>
            </section>

            {/* CSS Animations */}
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
