import React, { useState, useRef, useImperativeHandle, forwardRef, useEffect } from 'react';
import { SliceData } from '../types';
import * as LucideIcons from 'lucide-react';

export interface WheelHandle {
  spin: () => void;
}

interface WheelProps {
  data: SliceData[];
  onSliceClick: (slice: SliceData) => void;
  onSpinComplete?: (slice: SliceData) => void;
}

const Wheel = forwardRef<WheelHandle, WheelProps>(({ data, onSliceClick, onSpinComplete }, ref) => {
  const [hoveredSlice, setHoveredSlice] = useState<string | null>(null);
  const [rotationAngle, setRotationAngle] = useState(0); // For the ball/indicator
  const [isSpinning, setIsSpinning] = useState(false);
  
  // Use a ref for animation frame to avoid closure staleness
  const animationRef = useRef<number>(0);

  // SVG Configuration
  const size = 600;
  const center = size / 2;
  const radius = size / 2 - 20; // Padding
  const innerRadius = 80; // Size of the donut hole
  
  // The visual "ball" radius placement (between inner and outer)
  const trackRadius = innerRadius + (radius - innerRadius) / 2; 

  // Expose spin method to parent
  useImperativeHandle(ref, () => ({
    spin: () => {
      if (isSpinning) return;
      setIsSpinning(true);
      setHoveredSlice(null); // Clear hover effects during spin

      // 1. Pick a random winner
      const randomIndex = Math.floor(Math.random() * data.length);
      const winner = data[randomIndex];

      // 2. Calculate target angle
      // The ball rotates clockwise.
      // Slices are defined 0-45, 45-90 etc. (0 is Top).
      // Target is the middle of the slice.
      const sliceCenter = winner.startAngle + (winner.endAngle - winner.startAngle) / 2;
      
      // 3. Setup Physics
      // We want to rotate at least 4-6 full times + the distance to the slice.
      const fullRotations = 5 * 360; 
      // Current angle might be > 360 if we spun before. Normalize or accumulate?
      // Accumulating is smoother.
      const currentVisualAngle = rotationAngle % 360;
      const distanceToTarget = (sliceCenter - currentVisualAngle + 360) % 360;
      
      const totalRotation = rotationAngle + fullRotations + distanceToTarget;
      
      const startTime = performance.now();
      const duration = 4000; // 4 seconds

      const animate = (time: number) => {
        const elapsed = time - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing: Cubic Out (starts fast, slows down gently)
        const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
        const easedProgress = easeOutCubic(progress);

        const newAngle = rotationAngle + (totalRotation - rotationAngle) * easedProgress;
        setRotationAngle(newAngle);

        if (progress < 1) {
          animationRef.current = requestAnimationFrame(animate);
        } else {
          // Animation done
          setIsSpinning(false);
          setRotationAngle(totalRotation); // Snap to exact end
          if (onSpinComplete) {
            onSpinComplete(winner);
          }
        }
      };

      animationRef.current = requestAnimationFrame(animate);
    }
  }));

  // Helper to convert polar to cartesian coordinates
  const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
    const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
    return {
      x: centerX + (radius * Math.cos(angleInRadians)),
      y: centerY + (radius * Math.sin(angleInRadians))
    };
  };

  // Helper to create SVG arc path
  const createSlicePath = (startAngle: number, endAngle: number) => {
    // Outer Arc
    const startOuter = polarToCartesian(center, center, radius, endAngle);
    const endOuter = polarToCartesian(center, center, radius, startAngle);
    
    // Inner Arc
    const startInner = polarToCartesian(center, center, innerRadius, endAngle);
    const endInner = polarToCartesian(center, center, innerRadius, startAngle);

    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

    return [
      "M", startOuter.x, startOuter.y,
      "A", radius, radius, 0, largeArcFlag, 0, endOuter.x, endOuter.y,
      "L", endInner.x, endInner.y,
      "A", innerRadius, innerRadius, 0, largeArcFlag, 1, startInner.x, startInner.y,
      "Z"
    ].join(" ");
  };

  // Helper to split text into lines
  const splitText = (text: string) => {
    const words = text.split(' ');
    const lines = [];
    let currentLine = words[0];

    for (let i = 1; i < words.length; i++) {
        if (currentLine.length + words[i].length < 12) {
            currentLine += ' ' + words[i];
        } else {
            lines.push(currentLine);
            currentLine = words[i];
        }
    }
    lines.push(currentLine);
    return lines;
  };

  // Logic for center content
  const activeSliceData = hoveredSlice ? data.find(d => d.id === hoveredSlice) : null;
  // @ts-ignore
  const ActiveIcon = activeSliceData ? LucideIcons[activeSliceData.iconName] : null;

  // Ball Position Calculation
  const ballPos = polarToCartesian(center, center, innerRadius + 15, rotationAngle);

  return (
    <div className="relative w-full max-w-[600px] aspect-square mx-auto animate-fade-in">
      {/* Glow Effect behind the wheel based on hover */}
      <div 
        className="absolute inset-0 blur-3xl rounded-full transform scale-90 z-0 pointer-events-none transition-colors duration-500" 
        style={{ backgroundColor: activeSliceData ? `${activeSliceData.color}40` : 'rgba(59, 130, 246, 0.1)' }}
      />

      <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full relative z-10 drop-shadow-2xl">
        <defs>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            
            {/* Ball Glow */}
            <filter id="ball-glow">
                <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
                <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                </feMerge>
            </filter>
        </defs>

        {/* Center Hub Background */}
        <circle cx={center} cy={center} r={innerRadius - 5} fill="#0f172a" stroke="#334155" strokeWidth="2" />
        
        {/* Center Content: Dynamic */}
        {activeSliceData && ActiveIcon ? (
           <g className="animate-fade-in">
              <foreignObject x={center - 20} y={center - 35} width="40" height="40">
                  <div className="flex items-center justify-center w-full h-full text-slate-200">
                    <ActiveIcon size={32} color={activeSliceData.color} />
                  </div>
              </foreignObject>
              <text 
                x={center} 
                y={center + 20} 
                textAnchor="middle" 
                fill={activeSliceData.color}
                className="font-bold uppercase tracking-widest"
                style={{ fontSize: '10px' }}
              >
                {activeSliceData.subtitle}
              </text>
           </g>
        ) : (
            <text 
            x={center} 
            y={center} 
            textAnchor="middle" 
            dominantBaseline="middle" 
            fill="white" 
            className="font-display font-bold text-sm tracking-wider"
            style={{ fontSize: '18px', fill: '#94a3b8' }}
            >
            METAHODOS
            </text>
        )}

        {/* Slices */}
        {data.map((slice) => {
          const isHovered = hoveredSlice === slice.id;
          const path = createSlicePath(slice.startAngle, slice.endAngle);
          
          const midAngle = slice.startAngle + (slice.endAngle - slice.startAngle) / 2;
          
          // Icon position (closer to center)
          const iconPos = polarToCartesian(center, center, innerRadius + 40, midAngle);
          
          // Text position (further out)
          const textRadius = innerRadius + 110;
          const textPos = polarToCartesian(center, center, textRadius, midAngle);

          // Calculate Text Rotation to be readable
          const textRotation = midAngle > 180 ? midAngle + 90 : midAngle - 90;

          // Dynamic Icon Component
          // @ts-ignore
          const IconComponent = LucideIcons[slice.iconName] || LucideIcons.HelpCircle;

          const lines = splitText(slice.title);

          return (
            <g 
              key={slice.id} 
              onClick={() => {
                if (!isSpinning) onSliceClick(slice);
              }}
              onMouseEnter={() => {
                if (!isSpinning) setHoveredSlice(slice.id);
              }}
              onMouseLeave={() => setHoveredSlice(null)}
              className={`transition-all duration-300 ${isSpinning ? 'cursor-default' : 'cursor-pointer'}`}
              style={{ 
                transformOrigin: `${center}px ${center}px`,
                transform: isHovered && !isSpinning ? 'scale(1.02)' : 'scale(1)' 
              }}
            >
              <path
                d={path}
                fill={slice.color}
                fillOpacity={isHovered ? 1 : (isSpinning ? 0.9 : 0.85)}
                stroke="#0f172a"
                strokeWidth="4"
                className="transition-all duration-300 ease-out"
                style={{
                    filter: isHovered && !isSpinning ? 'url(#glow)' : 'none'
                }}
              />
              
              {/* Icon */}
              <foreignObject 
                x={iconPos.x - 16} 
                y={iconPos.y - 16} 
                width="32" 
                height="32"
                className="pointer-events-none"
              >
                <div className="flex items-center justify-center w-full h-full text-white drop-shadow-md">
                   <IconComponent size={24} strokeWidth={2.5} />
                </div>
              </foreignObject>

              {/* Title inside Slice */}
               <text
                x={textPos.x}
                y={textPos.y}
                fill="white"
                fontSize="11"
                fontWeight="700"
                textAnchor="middle"
                dominantBaseline="middle"
                transform={`rotate(${textRotation}, ${textPos.x}, ${textPos.y})`}
                className="pointer-events-none font-sans uppercase drop-shadow-md tracking-tight select-none"
                style={{ textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}
              >
                {lines.map((line, i) => (
                    <tspan key={i} x={textPos.x} dy={i === 0 ? (lines.length > 1 ? "-0.4em" : "0.3em") : "1.1em"}>
                        {line}
                    </tspan>
                ))}
              </text>
            </g>
          );
        })}

        {/* The Roulette Ball / Energy Node */}
        <circle 
            cx={ballPos.x} 
            cy={ballPos.y} 
            r="8" 
            fill="white"
            stroke="white"
            strokeWidth="2"
            filter="url(#ball-glow)"
            className="pointer-events-none z-50 transition-none"
        />
        <circle 
            cx={ballPos.x} 
            cy={ballPos.y} 
            r="16" 
            fill="none"
            stroke="white"
            strokeOpacity="0.5"
            strokeWidth="1"
            className="pointer-events-none animate-ping"
        />
      </svg>
    </div>
  );
});

export default Wheel;