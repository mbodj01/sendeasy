
import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import AppSettings from './AppSettings';
import { cn } from '@/lib/utils';

interface PageLayoutProps {
  children: React.ReactNode;
  className?: string;
  fullHeight?: boolean;
  withoutPadding?: boolean;
}

const PageLayout: React.FC<PageLayoutProps> = ({ 
  children, 
  className,
  fullHeight = false,
  withoutPadding = false
}) => {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main 
        className={cn(
          "flex-grow pt-20",
          fullHeight ? "flex items-center" : "",
          !withoutPadding && "pb-12 md:pt-24 md:pb-16",
          className
        )}
      >
        {fullHeight ? children : (
          <div className="w-full">
            <AppSettings />
            {children}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default PageLayout;
