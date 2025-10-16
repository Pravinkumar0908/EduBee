'use client'
import { useState, useEffect } from 'react';
import {
    ChevronLeft,
    ChevronRight} from 'lucide-react';

export default function SmartInfo() {
    const [wikiData, setWikiData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [error, setError] = useState(null);
    const [lastFetchDate, setLastFetchDate] = useState(null);

    useEffect(() => {
        const fetchWikipediaFacts = async () => {
            try {
                const today = new Date();
                const todayString = today.toDateString(); // e.g., "Sat Oct 11 2025"

                // 🔥 CHECK LOCALSTORAGE FIRST
                const cachedData = localStorage.getItem('edubeeFacts');
                const cachedDate = localStorage.getItem('edubeeFetchDate');

                // If cache exists AND it's from today, use it
                if (cachedData && cachedDate === todayString) {
                    console.log('✅ Using cached EduBee facts from localStorage');
                    setWikiData(JSON.parse(cachedData));
                    setLastFetchDate(cachedDate);
                    setLoading(false);
                    return; // Don't fetch from API
                }

                // If no cache or old cache, fetch from API
                console.log('📡 Fetching fresh EduBee facts from API...');

                const year = today.getFullYear();
                const month = String(today.getMonth() + 1).padStart(2, '0');
                const day = String(today.getDate()).padStart(2, '0');

                // Fetch from Wikipedia Featured Content API (Hindi)
                const response = await fetch(
                    `https://api.wikimedia.org/feed/v1/wikipedia/hi/featured/${year}/${month}/${day}`,
                    {
                        headers: {
                            'Api-User-Agent': 'EduBee/1.0 (Educational App)',
                        },
                    }
                );

                if (!response.ok) {
                    throw new Error('Failed to fetch Wikipedia data');
                }

                const data = await response.json();

                // Extract interesting facts
                const facts = [];

                // Featured Article
                if (data.tfa) {
                    facts.push({
                        title: 'Featured Article',
                        content: data.tfa.extract || data.tfa.description,
                        pageTitle: data.tfa.title,
                        icon: '📚',
                        type: 'article'
                    });
                }

                // On This Day Events
                if (data.onthisday && data.onthisday.length > 0) {
                    const randomEvent = data.onthisday[Math.floor(Math.random() * Math.min(3, data.onthisday.length))];
                    if (randomEvent && randomEvent.text) {
                        facts.push({
                            title: 'On This Day',
                            content: randomEvent.text,
                            year: randomEvent.year,
                            icon: '📅',
                            type: 'history'
                        });
                    }
                }

                // Most Read Article
                if (data.mostread && data.mostread.articles && data.mostread.articles.length > 0) {
                    const topArticle = data.mostread.articles[0];
                    facts.push({
                        title: 'Trending Now',
                        content: topArticle.extract || topArticle.description,
                        pageTitle: topArticle.title,
                        views: topArticle.views,
                        icon: '🔥',
                        type: 'trending'
                    });
                }

                // Did You Know
                if (data.news && data.news.length > 0) {
                    const newsItem = data.news[0];
                    facts.push({
                        title: 'Did You Know?',
                        content: newsItem.story || newsItem.text,
                        icon: '💡',
                        type: 'news'
                    });
                }

                const finalFacts = facts.slice(0, 5); // Limit to 5 facts

                // 🔥 SAVE TO LOCALSTORAGE
                localStorage.setItem('edubeeFacts', JSON.stringify(finalFacts));
                localStorage.setItem('edubeeFetchDate', todayString);

                console.log('✅ Fresh facts fetched and cached');

                setWikiData(finalFacts);
                setLastFetchDate(todayString);
                setLoading(false);

            } catch (err) {
                console.error('Error fetching EduBee data:', err);
                setError(err.message);

                // Try to use cached data even if expired
                const cachedData = localStorage.getItem('edubeeFacts');
                if (cachedData) {
                    console.log('⚠️ Using old cached data due to fetch error');
                    setWikiData(JSON.parse(cachedData));
                } else {
                    // Fallback static data
                    const fallbackData = [
                        {
                            title: 'Did You Know? 💡',
                            content: 'Light travels at approximately 299,792 kilometers per second, making it the fastest thing in the universe!',
                            icon: '💡',
                            type: 'fact'
                        },
                        {
                            title: 'Amazing Fact 🧬',
                            content: 'The human brain contains approximately 86 billion neurons, making it the most complex organ in our body.',
                            icon: '🧬',
                            type: 'fact'
                        },
                        {
                            title: 'Geography ⛰️',
                            content: 'Mount Everest is 8,848 meters tall, the highest peak on Earth, located in the Himalayas.',
                            icon: '⛰️',
                            type: 'fact'
                        },
                        {
                            title: 'Space Fact 🌌',
                            content: 'There are more stars in the universe than grains of sand on all the beaches on Earth!',
                            icon: '🌌',
                            type: 'fact'
                        },
                        {
                            title: 'History 📜',
                            content: 'The Great Wall of China is over 21,000 kilometers long and took more than 2,000 years to build.',
                            icon: '📜',
                            type: 'fact'
                        }
                    ];
                    setWikiData(fallbackData);
                }
                setLoading(false);
            }
        };

        fetchWikipediaFacts();
    }, []); // ✅ Empty dependency array - runs only once on mount

    const nextSlide = () => {
        if (wikiData && wikiData.length > 0) {
            setCurrentIndex((prev) => (prev + 1) % wikiData.length);
        }
    };

    const prevSlide = () => {
        if (wikiData && wikiData.length > 0) {
            setCurrentIndex((prev) => (prev - 1 + wikiData.length) % wikiData.length);
        }
    };

    // Manual refresh function
    const handleManualRefresh = () => {
        // Clear cache and force refresh
        localStorage.removeItem('edubeeFacts');
        localStorage.removeItem('edubeeFetchDate');
        setLoading(true);
        window.location.reload(); // Force reload to trigger useEffect
    };

    if (loading) {
        return (
            <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-3xl p-6 lg:p-8 shadow-2xl">
                <div className="flex items-center justify-center space-x-3">
                    <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-white font-medium">Loading EduBee Facts...</p>
                </div>
            </div>
        );
    }

    if (!wikiData || wikiData.length === 0) {
        return null;
    }

    const currentFact = wikiData[currentIndex];

    return (
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-3xl p-6 lg:p-8 shadow-2xl relative overflow-hidden">
            {/* Animated Background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full animate-pulse"></div>
                <div className="absolute top-1/2 -left-10 w-32 h-32 bg-white/5 rounded-full animate-bounce"></div>
                <div className="absolute bottom-0 right-1/3 w-24 h-24 bg-white/10 rounded-full animate-ping"></div>
            </div>

            <div className="relative z-10">
                {/* Header with Refresh Button */}
             

                {/* Fact Card */}
                <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 min-h-[200px] flex flex-col justify-between">
                    <div>
                        <div className="flex items-center space-x-3 mb-4">
                            <span className="text-4xl">{currentFact.icon}</span>
                            <div>
                                {currentFact.pageTitle && (
                                    <p className="text-sm text-white/70">{currentFact.pageTitle}</p>
                                )}
                                {currentFact.year && (
                                    <p className="text-sm text-yellow-300 font-medium">Year: {currentFact.year}</p>
                                )}
                            </div>
                        </div>

                        <p className="text-white text-base lg:text-lg leading-relaxed">
                            {currentFact.content}
                        </p>
                    </div>


                </div>


            </div>
        </div>
    );
}
