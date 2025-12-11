import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Dna } from 'lucide-react';

export const Header: React.FC = () => {
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path ? "text-gray-900 border-b-2 border-blue-700" : "text-gray-500 hover:text-gray-900";
  };

  return (
    <header className="h-16 bg-white border-b border-gray-200 fixed top-0 w-full z-50 flex items-center px-6 justify-between">
      <div className="flex items-center space-x-8">
        <Link to="/" className="flex items-center space-x-2">
          {/* Updated Logo */}
          <div className="h-8 w-8 flex items-center justify-center text-blue-700">
             <Dna size={28} strokeWidth={2.5} />
          </div>
          <span className="text-xl font-bold tracking-tight text-gray-900">TjLab Gene</span>
        </Link>

        <nav className="hidden md:flex space-x-6">
          <Link to="/collections" className={`h-16 flex items-center text-sm font-medium ${isActive('/collections')}`}>
            Collections
          </Link>
          <Link to="/datasets" className={`h-16 flex items-center text-sm font-medium ${isActive('/datasets')}`}>
            Datasets
          </Link>
          <Link to="/gene-expression" className={`h-16 flex items-center text-sm font-medium ${isActive('/gene-expression')}`}>
            Gene Expression
          </Link>
          <Link to="/gene" className={`h-16 flex items-center text-sm font-medium ${isActive('/gene')}`}>
            Differential Expression
          </Link>
        </nav>
      </div>

      <div className="flex items-center space-x-4">
         <button className="text-sm font-medium text-blue-700 hover:text-blue-900 hidden md:block">
           Log in
         </button>
         
         <button className="md:hidden">
           <Menu size={24} className="text-gray-700" />
         </button>
      </div>
    </header>
  );
};