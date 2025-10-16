"use client";
import React, { useState, useEffect, useRef } from "react";
import { fetchWikipediaSummary, getRelatedTopics } from "@/utils/fetchWikipedia";
import { findBestMatch, getSuggestions } from "@/utils/localAnswers";
import {
  Brain,
  Send,
  Sparkles,
  BookOpen,
  Loader2,
  MessageSquare,
  Zap,
  ExternalLink,
  TrendingUp,
  Lightbulb,
  Clock,
  Award,
  ChevronDown,
  X,
  RefreshCw,
  Languages,
  Search,
  AlertCircle,
  Calendar,
  Lock
} from "lucide-react";

// Daily limit configuration
const DAILY_QUESTION_LIMIT = 5;
const STORAGE_KEY = 'ai_assistant_daily_usage';

// Helper function to check and manage daily limit
function getDailyUsage() {
  if (typeof window === 'undefined') return { count: 0, date: new Date().toDateString() };

  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return { count: 0, date: new Date().toDateString() };
  }

  try {
    const data = JSON.parse(stored);
    const today = new Date().toDateString();

    // Reset count if it's a new day
    if (data.date !== today) {
      const newData = { count: 0, date: today };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      return newData;
    }

    return data;
  } catch (error) {
    return { count: 0, date: new Date().toDateString() };
  }
}

function incrementDailyUsage() {
  if (typeof window === 'undefined') return;

  const usage = getDailyUsage();
  usage.count += 1;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(usage));
  return usage;
}

function getRemainingQuestions() {
  const usage = getDailyUsage();
  return Math.max(0, DAILY_QUESTION_LIMIT - usage.count);
}

export default function AILearningAssistant() {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState([
    {
      type: "bot",
      content: "नमस्ते! 👋 मैं आपका AI शिक्षण सहायक हूँ। आप मुझसे किसी भी विषय के बारे में पूछ सकते हैं!",
      timestamp: new Date()
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [relatedTopics, setRelatedTopics] = useState([]);
  const [language, setLanguage] = useState("hi"); // hi or en
  const [remainingQuestions, setRemainingQuestions] = useState(DAILY_QUESTION_LIMIT);
  const [showLimitWarning, setShowLimitWarning] = useState(false);
  const [stats, setStats] = useState({
    questionsAsked: 0,
    knowledgeGained: 0,
    streakDays: 1
  });

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Initialize remaining questions on mount
  useEffect(() => {
    setRemainingQuestions(getRemainingQuestions());
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (query.length >= 2) {
      const autoSuggestions = getSuggestions(query);
      setSuggestions(autoSuggestions);
    } else {
      setSuggestions([]);
    }
  }, [query]);

  const handleSearch = async () => {
    if (!query.trim()) return;

    // Check daily limit
    const remaining = getRemainingQuestions();
    if (remaining <= 0) {
      setShowLimitWarning(true);
      const limitMessage = {
        type: "bot",
        content: language === 'hi'
          ? "⚠️ आपने आज की दैनिक सीमा (10 प्रश्न) पूरी कर ली है। कृपया कल वापस आएं! 🌅\n\nआपकी सीमा कल सुबह रीसेट हो जाएगी।"
          : "⚠️ You have reached today's daily limit (10 questions). Please come back tomorrow! 🌅\n\nYour limit will reset tomorrow morning.",
        source: "limit",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, limitMessage]);
      return;
    }

    const userMessage = {
      type: "user",
      content: query,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setLoading(true);
    setSuggestions([]);

    const currentQuery = query;
    setQuery("");

    try {
      // 1. Check local knowledge base first (fastest)
      const localMatch = findBestMatch(currentQuery);

      if (localMatch) {
        const botMessage = {
          type: "bot",
          content: localMatch.answer,
          category: localMatch.category,
          difficulty: localMatch.difficulty,
          relatedTopics: localMatch.relatedTopics,
          source: "local",
          timestamp: new Date()
        };

        setMessages(prev => [...prev, botMessage]);

        // Increment usage counter
        const newUsage = incrementDailyUsage();
        setRemainingQuestions(DAILY_QUESTION_LIMIT - newUsage.count);

        setStats(prev => ({
          ...prev,
          questionsAsked: prev.questionsAsked + 1,
          knowledgeGained: prev.knowledgeGained + 1
        }));

        // Show warning if only 2 questions left
        if (DAILY_QUESTION_LIMIT - newUsage.count <= 2) {
          setShowLimitWarning(true);
        }

        setLoading(false);
        return;
      }

      // 2. Try EduBee API
      const wikiData = await fetchWikipediaSummary(currentQuery, language);

      if (wikiData) {
        const botMessage = {
          type: "bot",
          content: wikiData.summary,
          title: wikiData.title,
          url: wikiData.url,
          thumbnail: wikiData.thumbnail,
          description: wikiData.description,
          source: "wikipedia",
          timestamp: new Date()
        };

        setMessages(prev => [...prev, botMessage]);

        // Increment usage counter
        const newUsage = incrementDailyUsage();
        setRemainingQuestions(DAILY_QUESTION_LIMIT - newUsage.count);

        // Fetch related topics
        const related = await getRelatedTopics(currentQuery, language);
        setRelatedTopics(related.slice(0, 3));

        setStats(prev => ({
          ...prev,
          questionsAsked: prev.questionsAsked + 1,
          knowledgeGained: prev.knowledgeGained + 2
        }));

        // Show warning if only 2 questions left
        if (DAILY_QUESTION_LIMIT - newUsage.count <= 2) {
          setShowLimitWarning(true);
        }
      } else {
        // 3. Fallback message
        const botMessage = {
          type: "bot",
          content: language === 'hi'
            ? "क्षमा करें, मुझे इस विषय की जानकारी नहीं मिल सकी। कृपया अपना प्रश्न दूसरे तरीके से पूछें या अधिक विशिष्ट बनाएं।"
            : "Sorry, I couldn't find information on this topic. Please try rephrasing your question or be more specific.",
          source: "fallback",
          timestamp: new Date()
        };

        setMessages(prev => [...prev, botMessage]);

        // Still count as a question
        const newUsage = incrementDailyUsage();
        setRemainingQuestions(DAILY_QUESTION_LIMIT - newUsage.count);

        if (DAILY_QUESTION_LIMIT - newUsage.count <= 2) {
          setShowLimitWarning(true);
        }
      }
    } catch (error) {
      console.error("Error:", error);
      const errorMessage = {
        type: "bot",
        content: language === 'hi'
          ? "कुछ गलत हो गया। कृपया पुनः प्रयास करें।"
          : "Something went wrong. Please try again.",
        source: "error",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    }

    setLoading(false);
  };

  const handleSuggestionClick = (suggestion) => {
    setQuery(suggestion.text);
    setSuggestions([]);
    inputRef.current?.focus();
  };

  const handleRelatedTopicClick = async (topic) => {
    setQuery(topic.title);
    await handleSearch();
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSearch();
    }
  };

  const clearChat = () => {
    setMessages([
      {
        type: "bot",
        content: language === 'hi'
          ? "Hello! 👋"
          : "Hello! 👋 I'm your AI Learning Assistant. You can ask me about any topic!",
        timestamp: new Date()
      }
    ]);
    setRelatedTopics([]);
    setShowLimitWarning(false);
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'hi' ? 'en' : 'hi');
  };

  const quickTopics = language === 'hi'
    ? ["प्रकाश संश्लेषण", "सौरमंडल", "जल चक्र", "गुरुत्वाकर्षण", "भारत का इतिहास"]
    : ["Photosynthesis", "Solar System", "Water Cycle", "Gravity", "Indian History"];



  // Check if limit is reached
  const isLimitReached = remainingQuestions <= 0;

  return (
    <div className="w-full max-w-9xl mb-14 mx-auto p-1">
      {/* Header Section */}
      <div className="bg-white rounded-3xl p-2 lg:p-2 shadow-2xl mb-2 relative overflow-hidden">
        <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>

        <div className="relative z-10 bg-orange-500 from-Orangewhite/10 via-white/5 to-transparent backdrop-blur-2xl rounded-3xl p-6 border border-white/20 shadow-2xl transition-all duration-500 hover:shadow-[0_0_30px_rgba(255,255,255,0.2)]">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/30 shadow-lg hover:scale-105 transition-transform duration-300">
                <Brain className="w-8 h-8 text-blue-100 animate-pulse drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]" />
              </div>
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold text-white flex items-center space-x-2 drop-shadow-[0_0_5px_rgba(0,0,0,0.3)]">
                  <span>🤖 AI Learning Assistant</span>
                </h1>
                <p className="text-slate-200 text-sm lg:text-base italic">
                  {language === 'hi'
                    ? 'EduBee + स्थानीय ज्ञानकोष से संचालित'
                    : 'Powered by EduBee + Local Knowledge Base'}
                </p>
              </div>
            </div>

            <button
              onClick={toggleLanguage}
              className="flex items-center space-x-2 bg-white/20 hover:bg-white/30 backdrop-blur-md px-4 py-2 rounded-full border border-white/30 transition-all duration-200 text-white font-medium"
            >
              <Languages className="w-5 h-5 text-white" />
              <span>{language === 'hi' ? 'हिन्दी' : 'English'}</span>
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-4 border border-white/20 shadow-inner hover:bg-white/20 transition-all duration-300">
              <div className="flex items-center space-x-2 mb-1">
                <MessageSquare className="w-4 h-4 text-blue-200" />
                <span className="text-slate-100 text-xs">
                  {language === 'hi' ? 'प्रश्न' : 'Questions'}
                </span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.questionsAsked}</p>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-4 border border-white/20 shadow-inner hover:bg-white/20 transition-all duration-300">
              <div className="flex items-center space-x-2 mb-1">
                <Award className="w-4 h-4 text-yellow-300" />
                <span className="text-slate-100 text-xs">
                  {language === 'hi' ? 'ज्ञान अंक' : 'Knowledge'}
                </span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.knowledgeGained}</p>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-4 border border-white/20 shadow-inner hover:bg-white/20 transition-all duration-300">
              <div className="flex items-center space-x-2 mb-1">
                <TrendingUp className="w-4 h-4 text-green-300" />
                <span className="text-slate-100 text-xs">
                  {language === 'hi' ? 'स्ट्रीक' : 'Streak'}
                </span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.streakDays} 🔥</p>
            </div>
          </div>
        </div>

      </div>


      {/* Quick Topics */}
      <div className="mb-2">
        <div className="flex items-center space-x-2 mb-2">
          <Lightbulb className="w-5 h-5 text-yellow-500" />
          <h3 className="text-lg font-bold text-gray-800">
            {language === 'hi' ? 'लोकप्रिय विषय' : 'Popular Topics'}
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">

        </div>
      </div>

      {/* Chat Messages */}
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 mb-2">
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <div className="flex items-center space-x-2">
            <MessageSquare className="w-5 h-5 text-purple-500" />
            <span className="font-bold text-gray-800">
              {language === 'hi' ? 'चैट' : 'Chat'}
            </span>
          </div>
          <button
            onClick={clearChat}
            className="flex items-center space-x-2 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-full text-sm font-medium transition-all duration-200"
          >
            <RefreshCw className="w-4 h-4" />
            <span>{language === 'hi' ? 'साफ करें' : 'Clear'}</span>
          </button>
        </div>

        <div className="h-96 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] ${msg.type === 'user' ? 'order-2' : 'order-1'}`}>
                <div
                  className={`rounded-2xl p-4 shadow-lg ${msg.type === 'user'
                      ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                      : msg.source === 'limit' || msg.source === 'error'
                        ? 'bg-red-50 text-red-800 border-2 border-red-200'
                        : 'bg-gray-50 text-gray-800 border border-gray-200'
                    }`}
                >
                  {msg.title && (
                    <h4 className="font-bold text-lg mb-2">{msg.title}</h4>
                  )}

                  <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>

                  {msg.category && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                        {msg.category}
                      </span>
                      {msg.difficulty && (
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${msg.difficulty === 'आसान' || msg.difficulty === 'Easy'
                            ? 'bg-green-100 text-green-700'
                            : msg.difficulty === 'मध्यम' || msg.difficulty === 'Medium'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-red-100 text-red-700'
                          }`}>
                          {msg.difficulty}
                        </span>
                      )}
                      {msg.source && msg.source !== 'limit' && msg.source !== 'error' && (
                        <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                          {msg.source === 'local' ? '📚 Local' : msg.source === 'EduBee' ? '🌐 EduBee' : '💡'}
                        </span>
                      )}
                    </div>
                  )}

                  {msg.url && (
                    <a
                      href={msg.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1 mt-3 text-blue-600 hover:text-blue-700 font-medium text-sm"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>{language === 'hi' ? 'और पढ़ें' : 'Read More'}</span>
                    </a>
                  )}

                  {msg.thumbnail && (
                    <img
                      src={msg.thumbnail}
                      alt={msg.title}
                      className="mt-3 rounded-lg max-w-full h-auto"
                    />
                  )}
                </div>

                <div className="flex items-center space-x-2 mt-1 px-2">
                  <Clock className="w-3 h-3 text-gray-400" />
                  <span className="text-xs text-gray-500">
                    {msg.timestamp.toLocaleTimeString('hi-IN', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-gray-50 rounded-2xl p-4 shadow-lg border border-gray-200">
                <div className="flex items-center space-x-3">
                  <Loader2 className="w-5 h-5 text-purple-500 animate-spin" />
                  <span className="text-gray-600">
                    {language === 'hi' ? 'जानकारी खोज रहे हैं...' : 'Searching for information...'}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Related Topics */}
      {relatedTopics.length > 0 && !isLimitReached && (
        <div className="mb-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-4 border border-blue-100">
          <div className="flex items-center space-x-2 mb-3">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-gray-800">
              {language === 'hi' ? 'संबंधित विषय' : 'Related Topics'}
            </h3>
          </div>
          <div className="space-y-2">
            {relatedTopics.map((topic, idx) => (
              <button
                key={idx}
                onClick={() => handleRelatedTopicClick(topic)}
                className="w-full text-left p-3 bg-white hover:bg-blue-50 rounded-xl border border-blue-100 transition-all duration-200 group"
              >
                <p className="font-medium text-gray-800 group-hover:text-blue-600">
                  {topic.title}
                </p>
                <p className="text-sm text-gray-500 line-clamp-1">{topic.snippet}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Section */}
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-4 relative">
        {/* Auto-suggestions */}
        {suggestions.length > 0 && !isLimitReached && (
          <div className="absolute bottom-full left-0 right-0 mb-2 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">
            {suggestions.map((suggestion, idx) => (
              <button
                key={idx}
                onClick={() => handleSuggestionClick(suggestion)}
                className="w-full text-left p-3 hover:bg-purple-50 border-b border-gray-100 last:border-b-0 transition-all duration-200"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-800">{suggestion.text}</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
                      {suggestion.category}
                    </span>
                    <Search className="w-4 h-4 text-gray-400" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center space-x-3">
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={
                isLimitReached
                  ? (language === 'hi' ? "दैनिक सीमा समाप्त - कल वापस आएं" : "Daily limit reached - come back tomorrow")
                  : (language === 'hi'
                    ? "कोई विषय लिखें... (जैसे: सौरमंडल, जल चक्र)"
                    : "Type a topic... (e.g., Solar System, Water Cycle)")
              }
              className={`w-full p-4 pr-12 border-2 rounded-2xl outline-none transition-all duration-200 ${isLimitReached
                  ? 'border-red-300 bg-red-50 text-red-400 cursor-not-allowed'
                  : 'border-gray-200 focus:border-purple-500 text-gray-800'
                } placeholder-gray-400`}
              disabled={loading || isLimitReached}
            />
            {query && !isLimitReached && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-100 rounded-full transition-all duration-200"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            )}
          </div>

          <button
            onClick={handleSearch}
            disabled={!query.trim() || loading || isLimitReached}
            className={`p-4 rounded-2xl font-medium transition-all duration-200 shadow-lg ${isLimitReached
                ? 'bg-gray-300 cursor-not-allowed'
                : loading
                  ? 'bg-gray-300'
                  : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transform hover:scale-105'
              } disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none`}
          >
            {loading ? (
              <Loader2 className="w-6 h-6 text-white animate-spin" />
            ) : isLimitReached ? (
              <Lock className="w-6 h-6 text-white" />
            ) : (
              <Send className="w-6 h-6 text-white" />
            )}
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
          <span>
            {isLimitReached
              ? (language === 'hi' ? '🔒 सीमा समाप्त - कल वापस आएं' : '🔒 Limit reached - come back tomorrow')
              : (language === 'hi'
                ? '💡 सुझाव: स्पष्ट और संक्षिप्त प्रश्न पूछें'
                : '💡 Tip: Ask clear and concise questions')
            }
          </span>
          <span className="flex items-center space-x-1">
            <Zap className="w-3 h-3 text-yellow-500" />
          </span>
        </div>
      </div>

    </div>
  );
}
