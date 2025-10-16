'use client'
import { useState, useEffect } from 'react';
import { Home, Calendar, User, Video, Book, Trophy, Sparkles } from 'lucide-react';
import { PiVideoBold } from "react-icons/pi";
const BottomNavbar = ({ 
    activeTab, 
    onTabChange, 
    className = "", 
    showLabels = true,
    animated = true 
}) => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [lastScrollY, setLastScrollY] = useState(0);
    const [isVisible, setIsVisible] = useState(true);
    const [ripples, setRipples] = useState({});

    // Enhanced navigation items with colorful gradients
    const navItems = [
        {
            id: 'dashboard',
            title: 'Home',
            hindiTitle: 'होम',
            icon: Home,
            activeColor: '#FF6B6B',
            gradientFrom: '#FF6B6B',
            gradientTo: '#FFE66D',
            bgActiveColor: 'rgba(255, 107, 107, 0.15)',
        },
        {
            id: 'studymaterial', 
            title: 'Study',
            hindiTitle: 'अध्ययन',
            icon: Book,
            activeColor: '#4ECDC4',
            gradientFrom: '#4ECDC4',
            gradientTo: '#44A08D',
            bgActiveColor: 'rgba(78, 205, 196, 0.15)',
        },
        {
            id: 'videoclasses',
            title: 'Video',
            hindiTitle: 'वीडियो',
            icon: PiVideoBold,
            activeColor: '#9B59B6',
            gradientFrom: '#9B59B6',
            gradientTo: '#E056FD',
            bgActiveColor: 'rgba(155, 89, 182, 0.15)',
        },
        {
            id: 'leaderboard',
            title: 'Board',
            hindiTitle: 'लीडरबोर्ड',
            icon: Trophy,
            activeColor: '#F39C12',
            gradientFrom: '#F39C12',
            gradientTo: '#F7DC6F',
            bgActiveColor: 'rgba(243, 156, 18, 0.15)',
        },
        {
            id: 'profile',
            title: 'Profile',
            hindiTitle: 'प्रोफ़ाइल',
            icon: User,
            activeColor: '#3498DB',
            gradientFrom: '#3498DB',
            gradientTo: '#8E44AD',
            bgActiveColor: 'rgba(52, 152, 219, 0.15)',
        },
    ];

    // Auto-hide navbar on scroll with smooth transition
    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;
            
            if (currentScrollY > lastScrollY && currentScrollY > 100) {
                setIsVisible(false);
            } else {
                setIsVisible(true);
            }
            
            setIsScrolled(currentScrollY > 10);
            setLastScrollY(currentScrollY);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [lastScrollY]);

    const createRipple = (itemId, event) => {
        const button = event.currentTarget;
        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;

        const ripple = { x, y, size };
        setRipples(prev => ({ ...prev, [itemId]: ripple }));

        setTimeout(() => {
            setRipples(prev => {
                const newRipples = { ...prev };
                delete newRipples[itemId];
                return newRipples;
            });
        }, 600);
    };

    const handleTabClick = (itemId, event) => {
        createRipple(itemId, event);
        onTabChange(itemId);
        if (navigator.vibrate) navigator.vibrate(50);
    };

    return (
        <>
            <style jsx>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-8px); }
                }

                @keyframes ripple {
                    0% {
                        transform: scale(0);
                        opacity: 0.6;
                    }
                    100% {
                        transform: scale(2.5);
                        opacity: 0;
                    }
                }

                @keyframes shimmer {
                    0% { background-position: -200% center; }
                    100% { background-position: 200% center; }
                }

                @keyframes glow {
                    0%, 100% { 
                        box-shadow: 0 0 20px rgba(255, 107, 107, 0.3),
                                    0 0 40px rgba(78, 205, 196, 0.2),
                                    0 0 60px rgba(155, 89, 182, 0.1);
                    }
                    50% { 
                        box-shadow: 0 0 30px rgba(255, 107, 107, 0.4),
                                    0 0 50px rgba(78, 205, 196, 0.3),
                                    0 0 70px rgba(155, 89, 182, 0.2);
                    }
                }

                .float-animation {
                    animation: float 3s ease-in-out infinite;
                }

                .glow-effect {
                    animation: glow 3s ease-in-out infinite;
                }

                .shimmer-bg {
                    background: linear-gradient(
                        90deg,
                        transparent 0%,
                        rgba(255, 255, 255, 0.3) 50%,
                        transparent 100%
                    );
                    background-size: 200% 100%;
                    animation: shimmer 3s linear infinite;
                }

                .ripple-effect {
                    position: absolute;
                    border-radius: 50%;
                    background: radial-gradient(circle, rgba(255, 255, 255, 0.6) 0%, transparent 70%);
                    animation: ripple 0.6s ease-out;
                    pointer-events: none;
                }

                .gradient-text {
                    background: linear-gradient(135deg, var(--gradient-from), var(--gradient-to));
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                }

                .icon-shadow {
                    filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.15));
                }
            `}</style>

            <div 
                className={`
                    fixed -bottom-5 left-0 right-0 z-50 lg:hidden
                    transform transition-all duration-500 ease-in-out
                    ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'}
                    ${className}
                `}
            >
                <div className="px-0 pb-3 bg-transparent">
                    <div className={`
                        bg-gradient-to-r from-white/90 via-white/95 to-white/90
                        backdrop-blur-2xl 
                        rounded-[36px] shadow-2xl 
                        border-2 border-white/40
                        mx-2 mb-2
                        transition-all duration-500 ease-out
                        glow-effect
                        relative overflow-hidden
                    `}>
                        {/* Shimmer overlay */}
                        <div className="absolute inset-0 shimmer-bg pointer-events-none" />
                        
                        {/* Gradient border glow */}
                        <div className="absolute inset-0 rounded-[36px] bg-gradient-to-r from-pink-500/20 via-purple-500/20 to-blue-500/20 blur-xl -z-10" />
                        
                        <div className="flex items-center justify-around px-2 py-1 relative z-10">
                            {navItems.map((item, index) => {
                                const IconComponent = item.icon;
                                const isActive = activeTab === item.id;
                                const ripple = ripples[item.id];
                                
                                return (
                                    <button
                                        key={item.id}
                                        onClick={(e) => handleTabClick(item.id, e)}
                                        className={`
                                            relative flex flex-col items-center justify-center 
                                            p-3 min-w-[64px] flex-1 rounded-[24px]
                                            transition-all duration-500 ease-out
                                            ${isActive ? 'transform scale-110' : 'hover:scale-105 active:scale-95'}
                                            group overflow-hidden
                                        `}
                                        style={{ 
                                            transitionDelay: `${index * 60}ms`,
                                            '--gradient-from': item.gradientFrom,
                                            '--gradient-to': item.gradientTo,
                                        }}
                                    >
                                        {/* Animated background */}
                                        {isActive && (
                                            <>
                                                <div 
                                                    className="absolute inset-0 rounded-[24px] transition-all duration-500"
                                                    style={{ 
                                                        background: `linear-gradient(135deg, ${item.gradientFrom}15, ${item.gradientTo}25)`,
                                                    }}
                                                />
                                                <div 
                                                    className="absolute inset-0 rounded-[24px] opacity-40 blur-lg"
                                                    style={{ 
                                                        background: `linear-gradient(135deg, ${item.gradientFrom}, ${item.gradientTo})`,
                                                    }}
                                                />
                                            </>
                                        )}

                                        {/* Ripple effect */}
                                        {ripple && (
                                            <span
                                                className="ripple-effect"
                                                style={{
                                                    left: ripple.x,
                                                    top: ripple.y,
                                                    width: ripple.size,
                                                    height: ripple.size,
                                                }}
                                            />
                                        )}

                                        {/* Icon container with floating animation */}
                                        <div className={`
                                            relative flex items-center justify-center mb-1
                                            transition-all duration-500 ease-out
                                            ${isActive ? 'transform ' : ''}
                                        `}>
                                            {/* Icon glow effect */}
                                            {isActive && (
                                                <div 
                                                    className="absolute inset-0 rounded-full blur-md"
                                                    style={{
                                                        background: `radial-gradient(circle, ${item.activeColor}60, transparent)`,
                                                    }}
                                                />
                                            )}
                                            
                                            <IconComponent 
                                                className={`
                                                    w-7 h-7 transition-all duration-500 stroke-[2.5]
                                                    ${isActive ? 'icon-shadow' : 'text-gray-400'}
                                                    relative z-10
                                                `}
                                                style={{ 
                                                    color: isActive ? item.activeColor : undefined,
                                                    strokeWidth: isActive ? 2.5 : 2,
                                                }}
                                            />
                                            
                                            {/* Sparkle effect for active icon */}
                                            {isActive && (
                                                <Sparkles 
                                                    className="absolute w-4 h-4 -top-1 -right-1"
                                                    style={{ color: item.activeColor }}
                                                />
                                            )}
                                        </div>

                                        {/* Label with gradient text */}
                                        {showLabels && (
                                            <span 
                                                className={`
                                                    text-[10px] font-semibold transition-all duration-500
                                                    ${isActive ? 'gradient-text opacity-100 scale-105' : 'text-gray-500 opacity-70'}
                                                `}
                                                style={{
                                                    '--gradient-from': item.gradientFrom,
                                                    '--gradient-to': item.gradientTo,
                                                }}
                                            >
                                            </span>
                                        )}

                                        {/* Hover glow effect */}
                                        <div 
                                            className={`
                                                absolute inset-0 rounded-[24px] opacity-0 group-hover:opacity-100 
                                                transition-opacity duration-300 pointer-events-none
                                            `}
                                            style={{
                                                background: `radial-gradient(circle at center, ${item.activeColor}10, transparent)`,
                                            }}
                                        />
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default BottomNavbar;
