import Sidebar from '@/Components/Layout/Sidebar';
import Topbar from '@/Components/Layout/Topbar';
import FlashMessage from '@/Components/Feedback/FlashMessage';
import { useState } from 'react';

export default function AuthenticatedLayout({ header, children }) {
    const [expanded, setExpanded] = useState(true);

    return (
        <div className="h-screen bg-[#f8fafc] flex overflow-hidden font-sans antialiased text-gray-900">
            {/* Sidebar component - Fixed position handled inside */}
            <Sidebar expanded={expanded} setExpanded={setExpanded} />

            {/* Main Content Area */}
            <div 
                className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out relative ${
                    expanded ? 'pl-64' : 'pl-20'
                }`}
            >
                {/* Topbar & Page Header - Fixed at the top */}
                <div className="flex-none shadow-sm z-30">
                    <Topbar />
                    {header && (
                        <div className="bg-white border-b border-gray-100 px-8 py-5">
                            <div className="max-w-[1600px] mx-auto">
                                {header}
                            </div>
                        </div>
                    )}
                </div>

                {/* Main Viewport Content - Scrollable */}
                <main className="flex-1 overflow-y-auto overflow-x-hidden px-8 pb-8 custom-scrollbar">
                    <div className="max-w-[1600px] mx-auto pt-8">
                        {children}
                    </div>

                    {/* Footer inside the scrollable area or outside? 
                        ERP users often prefer footer at the very end of content or fixed. 
                        Let's put it as a fixed element below main or inside main at the end. */}
                </main>

                {/* Fixed Footer at the bottom */}
                <footer className="shrink-0 bg-white border-t border-gray-100 py-3 px-8 text-center text-[11px] text-gray-400 font-medium">
                    &copy; {new Date().getFullYear()} Elisoft ERP. All rights reserved.
                </footer>
            </div>
            
            <FlashMessage />
        </div>
    );
}
