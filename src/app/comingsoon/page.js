"use client";

import React, { useState, useEffect } from "react";
import {
  Rocket,
  Sparkles,
  Zap,
  Bell,
  Mail,
  Clock,
  CheckCircle,
  Star,
  TrendingUp,
  Gift,
  Users,
  Shield,
  Target,
  X,
  Check
} from "lucide-react";

export default function ComingSoon() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  // Launch date (set your date here)
  const launchDate = new Date("2025-12-31T00:00:00").getTime();

  // Countdown Timer
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const distance = launchDate - now;

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000),
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email) {
      showMessage("error", "Please enter your email");
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showMessage("error", "Please enter a valid email");
      return;
    }

    // Here you can add Firebase/API call to save email
    setSubscribed(true);
    showMessage("success", "You're on the waitlist!");
    setEmail("");
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: "", text: "" }), 3000);
  };

  // Upcoming features list
  const upcomingFeatures = [
    {
      icon: Zap,
      title: "AI-Powered Search",
      description: "Advanced AI algorithms to find perfect jobs instantly",
      color: "blue",
      status: "Coming Soon",
    },
    {
      icon: Bell,
      title: "Smart Notifications",
      description: "Get instant alerts for jobs matching your profile",
      color: "purple",
      status: "Coming Soon",
    },
    {
      icon: Users,
      title: "Community Forum",
      description: "Connect with other job seekers and share experiences",
      color: "green",
      status: "Coming Soon",
    },
    {
      icon: Target,
      title: "Job Matching",
      description: "ML-based job recommendations tailored for you",
      color: "red",
      status: "Coming Soon",
    },
    {
      icon: Shield,
      title: "Resume Builder",
      description: "Professional resume templates with AI suggestions",
      color: "yellow",
      status: "Coming Soon",
    },
    {
      icon: Gift,
      title: "Interview Prep",
      description: "Mock interviews and preparation materials",
      color: "pink",
      status: "Coming Soon",
    },
  ];

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Message Toast */}
      {message.text && (
        <div
          className={`fixed top-4 right-4 z-50 px-6 py-4 rounded-xl shadow-2xl flex items-center space-x-3 border-2 ${
            message.type === "success"
              ? "bg-green-50 border-green-500 text-green-700"
              : "bg-red-50 border-red-500 text-red-700"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle className="w-5 h-5" />
          ) : (
            <X className="w-5 h-5" />
          )}
          <span className="font-semibold">{message.text}</span>
        </div>
      )}

      {/* Hero Section */}
      <div className="relative min-h-screen flex items-center justify-center px-4 py-12">
        {/* Background Animation */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 left-10 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
          <div className="absolute top-40 right-10 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
          <div className="absolute bottom-20 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
        </div>

        <div className="relative z-10 max-w-6xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center space-x-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full mb-6 animate-bounce">
            <Sparkles className="w-4 h-4" />
            <span className="font-semibold text-sm">Something Amazing is Coming</span>
          </div>

          {/* Main Heading */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-gray-900 mb-6 leading-tight">
            Exciting New Features
            <br />
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Coming Soon!
            </span>
          </h1>

          {/* Description */}
          <p className="text-lg sm:text-xl text-gray-600 mb-12 max-w-3xl mx-auto">
            We're working hard to bring you powerful new features that will revolutionize your job
            search experience. Get notified when we launch!
          </p>

          {/* Countdown Timer */}
          <div className="mb-12">
            <p className="text-sm font-semibold text-gray-500 mb-4 uppercase tracking-wider">
              Launching In
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
              {[
                { label: "Days", value: timeLeft.days },
                { label: "Hours", value: timeLeft.hours },
                { label: "Minutes", value: timeLeft.minutes },
                { label: "Seconds", value: timeLeft.seconds },
              ].map((item, index) => (
                <div
                  key={index}
                  className="bg-white rounded-2xl shadow-xl p-6 border-2 border-gray-200"
                >
                  <div className="text-4xl sm:text-5xl font-black text-blue-600 mb-2">
                    {String(item.value).padStart(2, "0")}
                  </div>
                  <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Email Subscription Form */}
          <div className="max-w-md mx-auto mb-16">
            {!subscribed ? (
              <form onSubmit={handleSubscribe} className="relative">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 border-2 border-gray-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    />
                  </div>
                  <button
                    type="submit"
                    className="flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-bold transition-all shadow-lg hover:shadow-xl"
                  >
                    <Bell className="w-5 h-5" />
                    <span>Notify Me</span>
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-3 text-left">
                  Join 10,000+ users waiting for launch. No spam, ever.
                </p>
              </form>
            ) : (
              <div className="bg-green-50 border-2 border-green-500 rounded-xl p-6">
                <div className="flex items-center justify-center space-x-3 mb-2">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                  <h3 className="text-xl font-bold text-green-900">You're on the list!</h3>
                </div>
                <p className="text-green-700">
                  We'll notify you as soon as we launch. Stay tuned!
                </p>
              </div>
            )}
          </div>

          {/* Social Proof */}
          <div className="flex items-center justify-center space-x-8 text-sm text-gray-600">
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-blue-600" />
              <span className="font-semibold">10,000+ Waitlist</span>
            </div>
            <div className="flex items-center space-x-2">
              <Star className="w-5 h-5 text-yellow-500 fill-current" />
              <span className="font-semibold">5.0 Rating</span>
            </div>
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              <span className="font-semibold">Fast Growing</span>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="relative py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center space-x-2 bg-purple-100 text-purple-700 px-4 py-2 rounded-full mb-4">
              <Rocket className="w-4 h-4" />
              <span className="font-semibold text-sm">What's Coming</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 mb-4">
              Upcoming Features
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Discover the exciting new features we're building to make your job search easier and
              more effective
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingFeatures.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 p-8 border-2 border-gray-100 hover:border-blue-300"
                >
                  {/* Icon */}
                  <div
                    className={`w-16 h-16 mb-6 rounded-xl flex items-center justify-center ${
                      feature.color === "blue"
                        ? "bg-blue-100"
                        : feature.color === "purple"
                        ? "bg-purple-100"
                        : feature.color === "green"
                        ? "bg-green-100"
                        : feature.color === "red"
                        ? "bg-red-100"
                        : feature.color === "yellow"
                        ? "bg-yellow-100"
                        : "bg-pink-100"
                    }`}
                  >
                    <Icon
                      className={`w-8 h-8 ${
                        feature.color === "blue"
                          ? "text-blue-600"
                          : feature.color === "purple"
                          ? "text-purple-600"
                          : feature.color === "green"
                          ? "text-green-600"
                          : feature.color === "red"
                          ? "text-red-600"
                          : feature.color === "yellow"
                          ? "text-yellow-600"
                          : "text-pink-600"
                      }`}
                    />
                  </div>

                  {/* Content */}
                  <div className="mb-4">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                    <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                  </div>

                  {/* Status Badge */}
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-orange-500" />
                    <span className="text-sm font-semibold text-orange-600">{feature.status}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="relative py-20 px-4">
        <div className="max-w-4xl mx-auto bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 rounded-3xl shadow-2xl p-8 sm:p-12 text-center text-white">
          <Rocket className="w-16 h-16 mx-auto mb-6 animate-bounce" />
          <h2 className="text-3xl sm:text-4xl font-black mb-4">Don't Miss the Launch!</h2>
          <p className="text-lg sm:text-xl text-white/90 mb-8">
            Be the first to experience these amazing features. Join our waitlist now!
          </p>

          {!subscribed ? (
            <form onSubmit={handleSubscribe} className="max-w-md mx-auto">
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 px-6 py-4 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-white"
                />
                <button
                  type="submit"
                  className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-4 rounded-xl font-bold transition-all shadow-lg"
                >
                  Get Notified
                </button>
              </div>
            </form>
          ) : (
            <div className="bg-white/20 backdrop-blur-sm border-2 border-white/30 rounded-xl p-6">
              <div className="flex items-center justify-center space-x-3">
                <Check className="w-8 h-8" />
                <span className="text-xl font-bold">You're all set! We'll be in touch soon.</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="py-8 text-center text-gray-600">
        <p className="text-sm">
          © 2025 EduBee India. All rights reserved. | Building something amazing for you ❤️
        </p>
      </div>

      {/* CSS Animation */}
      <style jsx>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
}
