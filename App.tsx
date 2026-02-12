import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import ChatInterface from './components/ChatInterface';
import Visualizer from './components/Visualizer';
import KnowledgeIndicator from './components/KnowledgeIndicator';
import AdminPortal from './components/AdminPortal';
import { LiveSessionManager } from './services/liveGeminiService';
import { ConnectionState, Message, UserProfile } from './types';

const App: React.FC = () => {
  const [connectionState, setConnectionState] = useState<ConnectionState>(ConnectionState.DISCONNECTED);
  const [messages, setMessages] = useState<Message[]>([]);
  const [volume, setVolume] = useState<number>(0);
  const [showAdminPortal, setShowAdminPortal] = useState(false);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false); // Mobile Drawer State
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  
  const sessionManager = useRef<LiveSessionManager | null>(null);

  useEffect(() => {
    return () => {
      if (sessionManager.current) {
        sessionManager.current.stopSession();
      }
    };
  }, []);

  const handleConnect = async () => {
    if (!process.env.API_KEY) {
      alert("API Key missing. Please set the API_KEY environment variable.");
      return;
    }

    if (sessionManager.current) {
       sessionManager.current.stopSession();
    }

    sessionManager.current = new LiveSessionManager(process.env.API_KEY);
    await sessionManager.current.startSession(
      setConnectionState,
      setMessages,
      setVolume,
      currentUser, 
      (user: UserProfile) => setCurrentUser(user)
    );
  };

  const handleDisconnect = () => {
    if (sessionManager.current) {
      sessionManager.current.stopSession();
      sessionManager.current = null;
    }
    setConnectionState(ConnectionState.DISCONNECTED);
    setVolume(0);
  };

  return (
    <div className="flex flex-col h-[100dvh] w-full overflow-hidden bg-neutral-50 fixed inset-0">
      <Header 
        onAdminClick={() => setShowAdminPortal(true)} 
        onMenuClick={() => setShowMobileSidebar(!showMobileSidebar)}
      />
      
      <AdminPortal isOpen={showAdminPortal} onClose={() => setShowAdminPortal(false)} />

      {/* Main Content Area - Enforced strict flex boundaries */}
      <main className="flex-1 flex w-full min-h-0 overflow-hidden relative">
        
        {/* DESKTOP SIDEBAR */}
        <aside className="w-80 bg-neutral-900 border-r border-neutral-800 flex flex-col hidden md:flex shrink-0 z-20 overflow-y-auto custom-scrollbar">
             <div className="p-6">
                <h2 className="text-white font-semibold text-lg mb-4 flex items-center gap-2">
                    <span className="w-1 h-5 bg-red-600 rounded-full"></span>
                    Session Active
                </h2>
                
                {/* User Card */}
                {currentUser ? (
                    <div className="bg-neutral-800/50 rounded-xl border border-neutral-700 p-4 mb-6 backdrop-blur-sm animate-in fade-in slide-in-from-top-2">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 rounded-full bg-neutral-700 flex items-center justify-center font-bold text-white border border-neutral-600">
                                {currentUser.firstName.charAt(0)}
                            </div>
                            <div>
                                <p className="text-sm text-white font-bold">{currentUser.firstName} {currentUser.lastName}</p>
                                <p className="text-[10px] text-neutral-400 uppercase tracking-wider">{currentUser.department}</p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                             <span className="text-[10px] bg-green-900/30 text-green-400 px-2 py-0.5 rounded border border-green-900/50">Verified</span>
                             <span className="text-[10px] bg-neutral-900 text-neutral-400 px-2 py-0.5 rounded border border-neutral-800">EMP: {currentUser.empId}</span>
                        </div>
                    </div>
                ) : (
                    <div className="bg-neutral-800/30 rounded-xl border border-neutral-800 border-dashed p-4 mb-6 text-center">
                        <p className="text-xs text-neutral-500">No active user verified.</p>
                    </div>
                )}

                <KnowledgeIndicator />
             </div>

             <div className="mt-auto p-6 border-t border-neutral-800 bg-neutral-950">
                <p className="text-neutral-600 text-[10px] text-center uppercase tracking-wider font-medium">
                    &copy; 2025 Sys Enact Consulting
                </p>
             </div>
        </aside>

        {/* MOBILE SIDEBAR (DRAWER) */}
        {showMobileSidebar && (
            <div className="absolute inset-0 z-50 md:hidden">
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowMobileSidebar(false)}></div>
                <div className="absolute left-0 top-0 bottom-0 w-3/4 max-w-xs bg-neutral-900 shadow-2xl p-6 overflow-y-auto animate-in slide-in-from-left duration-300">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-white font-bold text-lg">System Info</h2>
                        <button onClick={() => setShowMobileSidebar(false)} className="text-neutral-400">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                    {currentUser && (
                         <div className="bg-neutral-800 rounded-lg p-4 mb-6 border border-neutral-700">
                            <p className="text-[10px] text-neutral-500 uppercase tracking-wider font-bold mb-1">Authenticated User</p>
                            <p className="text-sm text-white font-bold">{currentUser.nameInFull}</p>
                            <p className="text-xs text-red-500 mt-0.5">{currentUser.title || currentUser.department}</p>
                        </div>
                    )}
                    <KnowledgeIndicator />
                </div>
            </div>
        )}

        {/* MAIN CHAT AREA WRAPPER */}
        <div className="flex-1 flex flex-col min-w-0 bg-white relative h-full">
            
            {/* SCROLLABLE MESSAGES - FLEX 1 and OVERFLOW AUTO is KEY here */}
            <div className="flex-1 overflow-y-auto custom-scrollbar relative bg-neutral-50/30 scroll-smooth">
                <div className="max-w-4xl mx-auto w-full min-h-full flex flex-col">
                   <ChatInterface messages={messages} />
                </div>
            </div>

            {/* STABLE BOTTOM CONTROLS - FIXED HEIGHT / SHRINK 0 */}
            <div className="shrink-0 bg-white border-t border-neutral-100 p-4 pb-6 z-30 shadow-[0_-4px_30px_rgba(0,0,0,0.03)] w-full">
               <div className="max-w-2xl mx-auto w-full flex flex-col items-center gap-2">
                  
                  {/* Visualizer Container - Increased Height for Glow */}
                  <div className="h-32 w-full flex items-center justify-center">
                      <Visualizer isActive={connectionState === ConnectionState.CONNECTED} volume={volume} />
                  </div>

                  {/* Buttons */}
                  <div className="w-full flex justify-center -mt-2">
                      {connectionState === ConnectionState.DISCONNECTED || connectionState === ConnectionState.ERROR ? (
                          <button 
                            onClick={handleConnect}
                            className="group relative w-full sm:w-auto min-w-[200px] inline-flex items-center justify-center px-8 py-3.5 text-sm font-bold text-white transition-all duration-200 bg-red-600 rounded-full hover:bg-red-700 hover:shadow-lg hover:shadow-red-600/30 active:scale-95 shadow-md"
                          >
                             <span className="absolute inset-0 rounded-full bg-white/20 group-hover:animate-pulse"></span>
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                             </svg>
                             <span className="relative">{currentUser ? 'Resume Training' : 'Start Consultation'}</span>
                          </button>
                      ) : (
                          <button 
                             onClick={handleDisconnect}
                             className="group inline-flex w-full sm:w-auto min-w-[200px] items-center justify-center px-8 py-3.5 text-sm font-bold text-white transition-all duration-200 bg-neutral-900 rounded-full hover:bg-black active:scale-95 shadow-md border border-neutral-800"
                          >
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                             </svg>
                             End Session
                          </button>
                      )}
                  </div>
                  
                  <div className="text-center h-4">
                      <p className="text-[10px] text-neutral-400 font-medium uppercase tracking-wider transition-opacity duration-300">
                        {connectionState === ConnectionState.CONNECTING ? 'Establishing Secure Link...' : ''}
                      </p>
                  </div>
               </div>
            </div>
        </div>
      </main>
    </div>
  );
};

export default App;