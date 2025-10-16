'use client'
import { useState, useEffect } from 'react';
import { Sparkles, RefreshCw, Heart, Share2 } from 'lucide-react';

export default function MotivationalQuotes() {
    const [quotes, setQuotes] = useState([]);
    const [currentQuote, setCurrentQuote] = useState(null);
    const [loading, setLoading] = useState(true);
    const [liked, setLiked] = useState(false);

    // Fetch quotes from JsonGPT API
    const fetchQuotes = async () => {
        setLoading(true);
        try {
            // JsonGPT API endpoint - AI Generated Motivational Quotes
            const response = await fetch(
                'https://api.jsongpt.com/json?prompt=Generate 7 motivational quotes for students in Hindi and English&quotes=array of quotes&authors=array of authors'
            );
            
            const data = await response.json();
            
            if (data && data.quotes && data.quotes.length > 0) {
                // Combine quotes with authors
                const formattedQuotes = data.quotes.map((quote, index) => ({
                    quote: quote,
                    author: data.authors && data.authors[index] ? data.authors[index] : 'Unknown',
                    hindi_quote: quote // API already gives motivational quotes
                }));
                
                setQuotes(formattedQuotes);
                setCurrentQuote(formattedQuotes[0]);
            } else {
                // Fallback quotes
                const fallbackQuotes = [
                    {
                        quote: "The secret of success is to never give up.",
                        author: "Mahatma Gandhi",
                        hindi_quote: "सफलता का रहस्य है कि आप कभी हार ना मानें।"
                    },
                    {
                        quote: "Education is the most powerful weapon to change the world.",
                        author: "Nelson Mandela",
                        hindi_quote: "शिक्षा सबसे शक्तिशाली हथियार है जिससे दुनिया को बदला जा सकता है।"
                    }
                ];
                setQuotes(fallbackQuotes);
                setCurrentQuote(fallbackQuotes[0]);
            }
        } catch (error) {
            console.error('JsonGPT API Error:', error);
            
            // Use fallback quotes on error
            const fallbackQuotes = [
                {
                    quote: "Students who work hard today become tomorrow's leaders.",
                    author: "A.P.J. Abdul Kalam",
                    hindi_quote: "जो छात्र आज मेहनत करते हैं, वे कल के नेता बनते हैं।"
                },
                {
                    quote: "Success is not final, failure is not fatal.",
                    author: "Winston Churchill",
                    hindi_quote: "सफलता अंतिम नहीं है, असफलता घातक नहीं है।"
                }
            ];
            setQuotes(fallbackQuotes);
            setCurrentQuote(fallbackQuotes[0]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQuotes();
    }, []);

    // Get random quote from the list
    const getRandomQuote = () => {
        if (quotes.length > 0) {
            const randomIndex = Math.floor(Math.random() * quotes.length);
            setCurrentQuote(quotes[randomIndex]);
            setLiked(false);
        }
    };

    const handleShare = () => {
        if (currentQuote) {
            const text = `${currentQuote.hindi_quote}\n\n"${currentQuote.quote}"\n- ${currentQuote.author}\n\n#Motivation #StudentLife #EduBee`;
            
            if (navigator.share) {
                navigator.share({
                    title: 'Daily Motivation - EduBee',
                    text: text,
                }).catch(err => console.log('Share failed:', err));
            } else {
                navigator.clipboard.writeText(text);
                alert('Quote copied to clipboard! 📋');
            }
        }
    };

    if (loading) {
        return (
            <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 rounded-3xl p-6 shadow-2xl animate-pulse">
                <div className="h-32 bg-white/20 rounded-2xl flex items-center justify-center">
                    <div className="flex space-x-2">
                        <div className="w-3 h-3 bg-white rounded-full animate-bounce"></div>
                        <div className="w-3 h-3 bg-white rounded-full animate-bounce delay-100"></div>
                        <div className="w-3 h-3 bg-white rounded-full animate-bounce delay-200"></div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="relative overflow-hidden bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 rounded-3xl p-2 lg:p-2 shadow-2xl">
            {/* Animated Background */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full animate-bounce"></div>
                <div className="absolute top-1/2 -left-8 w-24 h-24 bg-white/5 rounded-full animate-pulse"></div>
                <div className="absolute bottom-0 right-1/3 w-20 h-20 bg-white/10 rounded-full animate-ping"></div>
            </div>

            <div className="relative z-10">
                {/* Header */}
                <div className="flex items-center justify-between mb-2">
                    
                    <button 
                        onClick={getRandomQuote}
                        className="p-2 bg-white/20 hover:bg-white/30 backdrop-blur-lg rounded-full transition-all duration-300 hover:rotate-180 active:scale-95"
                        title="New Quote"
                    >
                        <RefreshCw className="w-5 h-5 text-white" />
                    </button>
                </div>

                {/* Quote Content */}
                {currentQuote && (
                    <div className="space-y-4">
                        {/* Hindi Quote */}
                        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-5 border border-white/20 transform transition-all duration-300 hover:scale-[1.02]">
                            <p className="text-xl lg:text-2xl font-bold text-white leading-relaxed">
                                "{currentQuote.hindi_quote}"
                            </p>
                        </div>



                        {/* Author & Actions */}
                        <div className="flex items-center justify-between">
                            <div className="bg-white/20 backdrop-blur-lg px-4 py-2 rounded-full border border-white/20 transform transition-all duration-300 hover:scale-105">
                                <p className="text-white font-medium text-sm">
                                    - {currentQuote.author}
                                </p>
                            </div>

                            <div className="flex items-center space-x-2">
                                <button
                                    onClick={() => setLiked(!liked)}
                                    className="p-3 bg-white/20 hover:bg-white/30 backdrop-blur-lg rounded-full transition-all duration-300 active:scale-95"
                                    title="Like Quote"
                                >
                                    <Heart 
                                        className={`w-5 h-5 transition-all ${liked ? 'fill-red-400 text-red-400 scale-110' : 'text-white'}`} 
                                    />
                                </button>
                                
                                <button
                                    onClick={handleShare}
                                    className="p-3 bg-white/20 hover:bg-white/30 backdrop-blur-lg rounded-full transition-all duration-300 active:scale-95"
                                    title="Share Quote"
                                >
                                    <Share2 className="w-5 h-5 text-white" />
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
