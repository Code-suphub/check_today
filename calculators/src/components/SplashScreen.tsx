import React from 'react';
import { TrendingUp } from 'lucide-react';

const SplashScreen: React.FC = () => {
  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center">
      <div className="text-center space-y-8">
        <div className="relative">
          <div className="w-24 h-24 mx-auto bg-gradient-to-r from-emerald-400 to-blue-500 rounded-2xl flex items-center justify-center shadow-2xl">
            <TrendingUp className="w-12 h-12 text-white" />
          </div>
          <div className="absolute -inset-4 bg-gradient-to-r from-emerald-400/30 to-blue-500/30 rounded-2xl blur-xl animate-pulse"></div>
        </div>
        
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-white tracking-tight">InvestPro</h1>
          <p className="text-blue-200 text-lg">Professional Investment Platform</p>
        </div>
        
        <div className="flex justify-center">
          <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;