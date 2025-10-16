'use client'
import { useEffect, useRef } from 'react';

// Diwali Crackers Overlay Component
export default function DiwaliCrackersOverlay() {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let cw = canvas.width = window.innerWidth;
        let ch = canvas.height = window.innerHeight;

        const fireworks = [];
        const particles = [];
        let hue = 120;
        let timerTick = 0;
        const timerTotal = 40;
        let animationId;

        // Resize handler
        const handleResize = () => {
            cw = canvas.width = window.innerWidth;
            ch = canvas.height = window.innerHeight;
        };
        window.addEventListener('resize', handleResize);

        // Random number generator
        function random(min, max) {
            return Math.random() * (max - min) + min;
        }

        // Calculate distance
        function calculateDistance(p1x, p1y, p2x, p2y) {
            const xDistance = p1x - p2x;
            const yDistance = p1y - p2y;
            return Math.sqrt(Math.pow(xDistance, 2) + Math.pow(yDistance, 2));
        }

        // Firework constructor
        function Firework(sx, sy, tx, ty) {
            this.x = sx;
            this.y = sy;
            this.sx = sx;
            this.sy = sy;
            this.tx = tx;
            this.ty = ty;
            this.distanceToTarget = calculateDistance(sx, sy, tx, ty);
            this.distanceTraveled = 0;
            this.coordinates = [];
            this.coordinateCount = 3;
            while (this.coordinateCount--) {
                this.coordinates.push([this.x, this.y]);
            }
            this.angle = Math.atan2(ty - sy, tx - sx);
            this.speed = 3;
            this.acceleration = 1.08;
            this.brightness = random(50, 70);
            this.targetRadius = 1;
        }

        // Update firework
        Firework.prototype.update = function (index) {
            this.coordinates.pop();
            this.coordinates.unshift([this.x, this.y]);
            if (this.targetRadius < 8) {
                this.targetRadius += 0.3;
            } else {
                this.targetRadius = 1;
            }
            this.speed *= this.acceleration;
            const vx = Math.cos(this.angle) * this.speed;
            const vy = Math.sin(this.angle) * this.speed;
            this.distanceTraveled = calculateDistance(this.sx, this.sy, this.x + vx, this.y + vy);
            if (this.distanceTraveled >= this.distanceToTarget) {
                createParticles(this.tx, this.ty);
                fireworks.splice(index, 1);
            } else {
                this.x += vx;
                this.y += vy;
            }
        };

        // Draw firework
        Firework.prototype.draw = function () {
            ctx.beginPath();
            ctx.moveTo(this.coordinates[this.coordinates.length - 1][0], this.coordinates[this.coordinates.length - 1][1]);
            ctx.lineTo(this.x, this.y);
            ctx.strokeStyle = 'hsl(' + hue + ', 100%, ' + this.brightness + '%)';
            ctx.lineWidth = 2;
            ctx.shadowBlur = 10;
            ctx.shadowColor = 'hsl(' + hue + ', 100%, 60%)';
            ctx.stroke();
        };

        // Particle constructor
        function Particle(x, y) {
            this.x = x;
            this.y = y;
            this.coordinates = [];
            this.coordinateCount = 5;
            while (this.coordinateCount--) {
                this.coordinates.push([this.x, this.y]);
            }
            this.angle = random(0, Math.PI * 2);
            this.speed = random(1, 12);
            this.friction = 0.95;
            this.gravity = 1;
            this.hue = random(hue - 30, hue + 30);
            this.brightness = random(50, 80);
            this.alpha = 1;
            this.decay = random(0.015, 0.03);
        }

        // Update particle
        Particle.prototype.update = function (index) {
            this.coordinates.pop();
            this.coordinates.unshift([this.x, this.y]);
            this.speed *= this.friction;
            this.x += Math.cos(this.angle) * this.speed;
            this.y += Math.sin(this.angle) * this.speed + this.gravity;
            this.alpha -= this.decay;
            if (this.alpha <= this.decay) {
                particles.splice(index, 1);
            }
        };

        // Draw particle
        Particle.prototype.draw = function () {
            ctx.beginPath();
            ctx.moveTo(this.coordinates[this.coordinates.length - 1][0], this.coordinates[this.coordinates.length - 1][1]);
            ctx.lineTo(this.x, this.y);
            ctx.strokeStyle = 'hsla(' + this.hue + ', 100%, ' + this.brightness + '%, ' + this.alpha + ')';
            ctx.lineWidth = 2;
            ctx.shadowBlur = 15;
            ctx.shadowColor = 'hsl(' + this.hue + ', 100%, 60%)';
            ctx.stroke();
        };

        // Create particle explosion
        function createParticles(x, y) {
            const particleCount = 60;
            for (let i = 0; i < particleCount; i++) {
                particles.push(new Particle(x, y));
            }
        }

        // Main animation loop
        function loop() {
            animationId = requestAnimationFrame(loop);
            hue += 0.5;

            ctx.globalCompositeOperation = 'destination-out';
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(0, 0, cw, ch);
            ctx.globalCompositeOperation = 'lighter';

            let i = fireworks.length;
            while (i--) {
                fireworks[i].draw();
                fireworks[i].update(i);
            }

            i = particles.length;
            while (i--) {
                particles[i].draw();
                particles[i].update(i);
            }

            if (timerTick >= timerTotal) {
                fireworks.push(new Firework(cw / 2, ch, random(0, cw), random(0, ch / 2)));
                timerTick = 0;
            } else {
                timerTick++;
            }
        }

        // Click handler
        const handleClick = (e) => {
            const rect = canvas.getBoundingClientRect();
            const mx = e.clientX - rect.left;
            const my = e.clientY - rect.top;
            fireworks.push(new Firework(cw / 2, ch, mx, my));
        };

        canvas.addEventListener('click', handleClick);

        // Initial fireworks
        setTimeout(() => {
            for (let i = 0; i < 3; i++) {
                setTimeout(() => {
                    fireworks.push(new Firework(cw / 2, ch, random(0, cw), random(0, ch / 2)));
                }, i * 200);
            }
        }, 500);

        loop();

        // Cleanup
        return () => {
            window.removeEventListener('resize', handleResize);
            canvas.removeEventListener('click', handleClick);
            cancelAnimationFrame(animationId);
        };
    }, []);

    return (
        <>
            {/* Crackers Canvas - Transparent Overlay */}
            <canvas
                ref={canvasRef}
                className="fixed top-0 left-0 w-full h-full pointer-events-auto cursor-crosshair z-50"
                style={{ background: 'transparent' }}
            />

            {/* Diwali Diyas at corners */}
            <div className="fixed inset-0 pointer-events-none z-[60]">
                {/* Top Left Diya */}
                <div className="absolute top-4 left-4 text-5xl animate-flicker" style={{ animationDelay: '0s' }}>
                    🪔
                </div>

                {/* Top Right Diya */}
                <div className="absolute top-4 right-4 text-5xl animate-flicker" style={{ animationDelay: '0.5s' }}>
                    🪔
                </div>

                {/* Bottom Left Diya */}
                <div className="absolute bottom-20 lg:bottom-4 left-4 text-5xl animate-flicker" style={{ animationDelay: '1s' }}>
                    🪔
                </div>

                {/* Bottom Right Diya */}
                <div className="absolute bottom-20 lg:bottom-4 right-4 text-5xl animate-flicker" style={{ animationDelay: '1.5s' }}>
                    🪔
                </div>

                {/* Center Top Diya */}
                <div className="absolute top-4 left-1/2 transform -translate-x-1/2 text-5xl animate-flicker" style={{ animationDelay: '0.3s' }}>
                    🪔
                </div>

                {/* Center Bottom Rangoli */}
                <div className="absolute bottom-20 lg:bottom-4 left-1/2 transform -translate-x-1/2 text-4xl animate-spin-slow">
                    ✦✧✦✧✦
                </div>

                {/* Top Center Diwali Greeting */}
                <div className="absolute top-1/4 left-1/2 transform -translate-x-1/2 text-center pointer-events-auto z-[70]">
                    <div className="text-4xl lg:text-6xl font-bold bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 bg-clip-text text-transparent animate-pulse drop-shadow-2xl">
                        🎆 Happy Diwali 🎆
                    </div>
                    <div className="text-xl lg:text-2xl mt-2 text-yellow-300 font-semibold drop-shadow-lg">
                        शुभ दीपावली
                    </div>
                </div>

                {/* Click instruction */}
                <div className="absolute bottom-32 lg:bottom-16 left-1/2 transform -translate-x-1/2 text-center pointer-events-none">
                    <div className="bg-black/50 backdrop-blur-sm px-6 py-3 rounded-full text-yellow-300 text-lg font-medium animate-bounce border-2 border-yellow-400">
                        ✨ Click anywhere for crackers! ✨
                    </div>
                </div>
            </div>

            {/* Custom animations */}
            <style jsx>{`
                @keyframes flicker {
                    0%, 100% {
                        opacity: 1;
                        transform: scale(1);
                        filter: drop-shadow(0 0 10px rgba(255, 165, 0, 0.8));
                    }
                    50% {
                        opacity: 0.8;
                        transform: scale(1.05);
                        filter: drop-shadow(0 0 20px rgba(255, 165, 0, 1));
                    }
                }

                .animate-flicker {
                    animation: flicker 2s ease-in-out infinite;
                }

                @keyframes spin-slow {
                    from {
                        transform: translateX(-50%) rotate(0deg);
                    }
                    to {
                        transform: translateX(-50%) rotate(360deg);
                    }
                }

                .animate-spin-slow {
                    animation: spin-slow 10s linear infinite;
                }
            `}</style>
        </>
    );
}
