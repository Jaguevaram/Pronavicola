import React from 'react';

interface LogoProps {
    className?: string;
}

export const Logo: React.FC<LogoProps> = ({ className = "h-12 w-auto" }) => {
    return (
        <svg 
            xmlns="http://www.w3.org/2000/svg" 
            viewBox="0 0 320 150" 
            className={className}
            aria-label="Purolomo PCP Logo"
            preserveAspectRatio="xMidYMid meet"
        >
            <text 
                x="50%" 
                y="35%" 
                dominantBaseline="middle" 
                textAnchor="middle" 
                fontFamily="Arial, Helvetica, sans-serif" 
                fontWeight="900" 
                fontSize="42" 
                fill="#DC2626"
            >
                PUROLOMO
            </text>
            <text 
                x="50%" 
                y="75%" 
                dominantBaseline="middle" 
                textAnchor="middle" 
                fontFamily="Arial, Helvetica, sans-serif" 
                fontWeight="900" 
                fontSize="42" 
                fill="#000000"
            >
                PCP
            </text>
        </svg>
    );
};