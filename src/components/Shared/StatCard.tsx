import React from 'react';

// Define the component's props, including the new color options
interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ElementType;
  color: 'indigo' | 'violet' | 'emerald' | 'blue' | 'purple' | 'green';
}

// The color mapping object that now includes the new variants
const colorVariants = {
  indigo: {
    bg: 'bg-indigo-100',
    text: 'text-indigo-600',
  },
  violet: {
    bg: 'bg-violet-100',
    text: 'text-violet-600',
  },
  emerald: {
    bg: 'bg-emerald-100',
    text: 'text-emerald-600',
  },
  // Kept old ones for backward compatibility if needed elsewhere
  blue: {
    bg: 'bg-blue-100',
    text: 'text-blue-600',
  },
  purple: {
    bg: 'bg-purple-100',
    text: 'text-purple-600',
  },
  green: {
    bg: 'bg-green-100',
    text: 'text-green-600',
  },
};

const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, color }) => {
  // This line caused the error. `colorVariants[color]` was undefined.
  // Now it will correctly find 'indigo', 'violet', etc.
  const selectedColor = colorVariants[color];

  // A small safeguard to prevent future crashes if an invalid color is passed
  if (!selectedColor) {
    console.error(`StatCard: Invalid color prop "${color}" provided.`);
    return null; // or render a default-styled card
  }

  return (
    <div className="bg-white p-5 rounded-xl shadow-md border border-zinc-200/80 flex items-center space-x-4 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      <div className={`flex-shrink-0 w-12 h-12 flex items-center justify-center rounded-full ${selectedColor.bg}`}>
        <Icon className={`w-6 h-6 ${selectedColor.text}`} />
      </div>
      <div>
        <p className="text-sm font-medium text-zinc-500">{title}</p>
        <p className="text-2xl font-bold text-zinc-800">{value}</p>
      </div>
    </div>
  );
};

export default StatCard;