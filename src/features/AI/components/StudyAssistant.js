'use client'
import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Sparkles, X, Trash2, } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function StudyAssistantChatbot({ userName = 'Student' }) {
  const [messages, setMessages] = useState([
    {
      role: 'model',
      content: `👋 Hello ${userName}! Main tumhara AI Study Assistant hoon! Aaj main tumhari padhai mein kaise help kar sakta hoon? 📚✨\n\nMain tumhe help kar sakta hoon:\n\n📝 Difficult concepts samjhane mein\n🧮 Problems solve karne mein\n📅 Study plan banane mein\n🎯 Practice questions dene mein\n💪 Exam preparation mein\n\nKoi bhi subject ka doubt ho to batao! 😊`
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  // Hinglish Quick Actions
  const quickActions = [
    { icon: '📐', text: 'Math help', prompt: 'Mujhe math problem solve karne mein help chahiye:' },
    { icon: '🔬', text: 'Science', prompt: 'Ye science concept samjhao:' },
    { icon: '📝', text: 'Essay', prompt: 'Essay likhne mein help karo:' },
    { icon: '🎯', text: 'Practice', prompt: 'Practice questions do on:' },
  ];

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');

    const newMessages = [...messages, { role: 'user', content: userMessage }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const userContext = {
        name: userName,
        timestamp: new Date().toISOString(),
        sessionLength: messages.length,
      };

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          chatHistory: chatHistory,
          userContext: userContext
        })
      });

      const data = await response.json();

      if (data.success) {
        setMessages([...newMessages, { role: 'model', content: data.response }]);
        setChatHistory(data.history || []);
      } else {
        setMessages([...newMessages, { 
          role: 'model', 
          content: `❌ ${data.error}`
        }]);
      }
    } catch (error) {
      console.error('❌ Error:', error);
      setMessages([...newMessages, { 
        role: 'model', 
        content: '❌ Network error. Please dobara try karo! 😊'
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAction = (prompt) => {
    setInput(prompt + ' ');
    inputRef.current?.focus();
  };

  const clearChat = () => {
    setMessages([{
      role: 'model',
      content: `👋 Chat clear ho gayi! Aaj kya seekhna hai, ${userName}? 😊📚`
    }]);
    setChatHistory([]);
  };

  // Floating Icon Button
  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-20 right-6 bg-none from-blue-600 to-purple-600 text-white p-3 border-1 rounded-full shadow-2xl hover:scale-110 hover:shadow-blue-500/50 transition-all duration-300 z-50 group"
        aria-label="Open Study Assistant"
      >
        <Bot className="w-7 h-7 text-black" />
        
        {/* Tooltip */}
        <span className="absolute bottom-full right-0 mb-2 px-3 py-1.5 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-lg">
          🎓 Study Assistant 
        </span>
      </button>
    );
  }

  // 📱 HALF SCREEN MOBILE DESIGN - Amazing Layout
  return (
    <>
      {/* Backdrop overlay for mobile */}
      <div 
        className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden"
        onClick={() => setIsOpen(false)}
      ></div>

      {/* Chatbot Container - Half screen on mobile, fixed size on desktop */}
      <div className="fixed bottom-0 right-0 left-0 md:bottom-6 md:right-6 md:left-auto w-full md:w-[420px] h-[60vh] md:h-[650px] bg-gradient-to-b from-white to-gray-50 rounded-t-3xl md:rounded-2xl shadow-2xl flex flex-col z-50 border-t-4 md:border border-blue-500">
        
        {/* Header - Gradient with glass effect */}
        <div className="relative bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white p-4 rounded-t-3xl md:rounded-t-2xl flex items-center justify-between flex-shrink-0 shadow-lg">
          {/* Animated background pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-0 w-32 h-32 bg-white rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute bottom-0 right-0 w-32 h-32 bg-white rounded-full blur-3xl animate-pulse delay-1000"></div>
          </div>

          <div className="flex items-center gap-3 relative z-10">
            <div className="relative">
              <div className="bg-white/20 p-2 rounded-full backdrop-blur-sm border border-white/30">
                <Bot className="w-6 h-6 animate-bounce" />
              </div>
              <Sparkles className="w-3 h-3 absolute -top-1 -right-1 text-yellow-300 animate-ping" />
            </div>
            <div>
              <h2 className="font-bold text-lg flex items-center gap-2">
                StudyHub AI
              </h2>
              <p className="text-xs text-blue-100 flex items-center gap-1">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                Online - Ready to help! 🎓
              </p>
            </div>
          </div>
          
          <button
            onClick={() => setIsOpen(false)}
            className="relative z-10 hover:bg-white/20 p-2 rounded-full transition-all active:scale-95"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages Container - Beautiful scroll */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
          {messages.map((msg, idx) => (
            <div
              key={`msg-${idx}-${msg.role}`}
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} animate-fadeIn`}
            >
              {/* Avatar with gradient */}
              <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 shadow-lg ${
                msg.role === 'user' 
                  ? 'bg-gradient-to-br from-blue-500 to-blue-600 ring-2 ring-blue-200' 
                  : 'bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 ring-2 ring-purple-200'
              }`}>
                {msg.role === 'user' ? 
                  <User className="w-5 h-5 text-white" /> : 
                  <Bot className="w-5 h-5 text-white" />
                }
              </div>

              {/* Message bubble */}
              <div className={`flex-1 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                <div className={`inline-block max-w-[85%] p-3 rounded-2xl text-sm shadow-md ${
                  msg.role === 'user' 
                    ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-tr-md' 
                    : 'bg-white text-gray-800 rounded-tl-md border border-gray-100'
                }`}>
                  {msg.role === 'user' ? (
                    <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                  ) : (
                    <div className="prose prose-sm max-w-none">
                      <ReactMarkdown 
                        remarkPlugins={[remarkGfm]}
                        components={{
                          p: ({node, ...props}) => <p className="my-1 leading-relaxed" {...props} />,
                          h1: ({node, ...props}) => <h1 className="my-2 font-bold text-base" {...props} />,
                          h2: ({node, ...props}) => <h2 className="my-2 font-bold text-sm" {...props} />,
                          h3: ({node, ...props}) => <h3 className="my-2 font-semibold text-sm" {...props} />,
                          ul: ({node, ...props}) => <ul className="my-2 list-disc pl-4 space-y-1" {...props} />,
                          ol: ({node, ...props}) => <ol className="my-2 list-decimal pl-4 space-y-1" {...props} />,
                          li: ({node, ...props}) => <li className="my-0.5" {...props} />,
                          strong: ({node, ...props}) => <strong className="font-bold text-blue-600" {...props} />,
                          code: ({node, inline, ...props}) => 
                            inline ? 
                              <code className="bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded text-xs font-mono" {...props} /> : 
                              <code className="block bg-gray-50 p-2 rounded text-xs overflow-x-auto my-2 border border-gray-200" {...props} />,
                          pre: ({node, ...props}) => <pre className="my-2 bg-gray-50 rounded overflow-hidden" {...props} />,
                          blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-blue-400 pl-3 my-2 italic text-gray-600" {...props} />,
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* Loading animation */}
          {loading && (
            <div className="flex gap-3 animate-fadeIn">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div className="bg-white p-3 rounded-2xl rounded-tl-md shadow-md border border-gray-100">
                <div className="flex gap-1.5">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce delay-100"></div>
                  <div className="w-2 h-2 bg-pink-500 rounded-full animate-bounce delay-200"></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Actions - Only show at start */}
        {messages.length <= 2 && (
          <div className="px-4 py-2 bg-gradient-to-r from-blue-50 to-purple-50 border-t border-gray-200 flex-shrink-0">
            <div className="grid grid-cols-2 gap-2">
              {quickActions.map((action, idx) => (
                <button
                  key={`action-${idx}`}
                  onClick={() => handleQuickAction(action.prompt)}
                  className="text-xs bg-white hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 border border-gray-200 hover:border-blue-300 p-2 rounded-xl transition-all flex items-center gap-2 shadow-sm hover:shadow-md active:scale-95"
                >
                  <span className="text-base">{action.icon}</span>
                  <span className="text-gray-700 font-medium truncate">{action.text}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Area - Beautiful design */}
        <div className="p-3 bg-white border-t border-gray-200 rounded-b-3xl md:rounded-b-2xl flex-shrink-0 shadow-inner">
          <div className="flex gap-2 items-end">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Apna question yahan likho..."
                className="w-full p-3 pr-10 border-2 border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none max-h-24 text-sm bg-gray-50 focus:bg-white transition-all"
                rows="1"
                disabled={loading}
              />
              {messages.length > 2 && (
                <button
                  onClick={clearChat}
                  className="absolute right-2 top-2.5 text-gray-400 hover:text-red-500 transition-colors"
                  title="Clear chat"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
            
            <button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-3 rounded-2xl hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all flex-shrink-0 active:scale-95"
              aria-label="Send"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            </button>
          </div>
          
          <p className="text-[10px] text-gray-500 mt-2 text-center">
            Enter = send • Shift+Enter = new line
          </p>
        </div>
      </div>

      {/* Custom CSS for animations and scrollbar */}
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        
        .delay-100 {
          animation-delay: 100ms;
        }
        
        .delay-200 {
          animation-delay: 200ms;
        }
        
        .delay-1000 {
          animation-delay: 1000ms;
        }
        
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #3b82f6, #9333ea);
          border-radius: 10px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(180deg, #2563eb, #7c3aed);
        }
      `}</style>
    </>
  );
}
