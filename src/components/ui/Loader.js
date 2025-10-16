'use client'
import { useState, useEffect } from 'react';
import {
    BookOpen, Video, Brain, FileText, Calculator,
    Globe, Trophy, Headphones, PenTool, Lightbulb
} from 'lucide-react';

const BookPageFlipLoader = ({ isLoading = true, onComplete = () => {} }) => {
    const [mounted, setMounted] = useState(false);
    const [pageFlipped, setPageFlipped] = useState(false);
    const [rotationAngle, setRotationAngle] = useState(0);

    // Check if component is mounted on client
    useEffect(() => {
        setMounted(true);
    }, []);

    // Study icons that rotate around book
    const studyIcons = [
        { Icon: BookOpen },
        { Icon: Video },
        { Icon: FileText },
        { Icon: Brain },
        { Icon: Calculator },
        { Icon: Globe },
        { Icon: Trophy },
        { Icon: Headphones },
        { Icon: PenTool },
        { Icon: Lightbulb }
    ];

    // Page flip animation
    useEffect(() => {
        if (!isLoading || !mounted) return;

        const flipTimer = setInterval(() => {
            setPageFlipped(prev => !prev);
        }, 800);

        return () => clearInterval(flipTimer);
    }, [isLoading, mounted]);

    // Continuous icon rotation
    useEffect(() => {
        if (!isLoading || !mounted) return;

        const rotateTimer = setInterval(() => {
            setRotationAngle(prev => prev + 3);
        }, 50);

        return () => clearInterval(rotateTimer);
    }, [isLoading, mounted]);

    // Auto complete after 6 seconds
    useEffect(() => {
        if (!isLoading || !mounted) return;

        const completeTimer = setTimeout(() => {
            onComplete();
        }, 6000);

        return () => clearTimeout(completeTimer);
    }, [isLoading, onComplete, mounted]);

    // Don't render until client side mounted
    if (!mounted || !isLoading) return null;

    return (
        <div className="fixed inset-0 z-50 bg-white flex items-center justify-center">
            
            {/* Main Container */}
            <div className="relative">
                
                {/* Center Book with Page Flip */}
                <div className="relative w-32 h-24 mx-auto">
                    
                    {/* Book Base */}
                    <div className="absolute inset-0 bg-blue-600 rounded-lg shadow-lg border-2 border-blue-700">
                        
                        {/* Book Spine */}
                        <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-blue-800 transform -translate-x-1/2"></div>
                        
                        {/* Left Page */}
                        <div className="absolute left-0 top-0 w-1/2 h-full bg-white rounded-l-lg border-r border-gray-300 p-2">
                            <div className="space-y-1">
                                <div className="h-1 bg-gray-300 rounded w-full"></div>
                                <div className="h-1 bg-gray-300 rounded w-3/4"></div>
                                <div className="h-1 bg-gray-300 rounded w-full"></div>
                                <div className="h-1 bg-gray-300 rounded w-2/3"></div>
                                <div className="h-1 bg-gray-300 rounded w-full"></div>
                            </div>
                        </div>
                        
                        {/* Right Page with Flip Animation */}
                        <div 
                            className="absolute right-0 top-0 w-1/2 h-full bg-white rounded-r-lg border-l border-gray-300 p-2 origin-left transition-transform duration-300"
                            style={{
                                transform: pageFlipped ? 'rotateY(-15deg)' : 'rotateY(0deg)',
                                transformStyle: 'preserve-3d'
                            }}
                        >
                            <div className="space-y-1">
                                <div className="h-1 bg-gray-400 rounded w-2/3"></div>
                                <div className="h-1 bg-gray-400 rounded w-full"></div>
                                <div className="h-1 bg-gray-400 rounded w-1/2"></div>
                                <div className="h-1 bg-gray-400 rounded w-3/4"></div>
                                <div className="h-1 bg-gray-400 rounded w-full"></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Rotating Icons Around Book */}
                <div className="absolute inset-0 flex items-center justify-center">
                    {studyIcons.map((item, index) => {
                        const { Icon } = item;
                        const baseAngle = (360 / studyIcons.length) * index;
                        const currentAngle = baseAngle + rotationAngle;
                        const radius = 100;
                        const x = Math.cos((currentAngle * Math.PI) / 180) * radius;
                        const y = Math.sin((currentAngle * Math.PI) / 180) * radius;

                        return (
                            <div
                                key={`study-icon-${index}`}
                                className="absolute w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center shadow-md border border-gray-200"
                                style={{
                                    transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`,
                                    left: '50%',
                                    top: '50%',
                                    marginLeft: '-20px',
                                    marginTop: '-20px'
                                }}
                            >
                                <Icon className="w-5 h-5 text-gray-600" />
                            </div>
                        );
                    })}
                </div>

                {/* Outer Ring for Visual Effect */}
                <div 
                    className="absolute inset-0 flex items-center justify-center"
                    style={{
                        transform: `rotate(${(-rotationAngle).toFixed(2)}deg)`,
                        transition: 'none'
                    }}
                >
                    <div className="w-56 h-56 border-2 border-gray-200 rounded-full opacity-30"></div>
                </div>

            </div>
        </div>
    );
};

export default BookPageFlipLoader;
