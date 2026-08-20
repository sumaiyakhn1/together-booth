'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Camera, Heart, Users, User } from 'lucide-react';

export default function Landing() {
  const [roomCode, setRoomCode] = useState('');
  const [userName, setUserName] = useState('');
  const router = useRouter();

  const handleCreateBooth = () => {
    if (!userName.trim()) return;
    // Generate a random 6-character room code
    const newRoomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    
    // Pass username via query params since we don't have location state in Next.js app router the same way
    router.push(`/booth/${newRoomCode}?name=${encodeURIComponent(userName.trim())}`);
  };

  const handleJoinBooth = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomCode.trim() && userName.trim()) {
      router.push(`/booth/${roomCode.trim().toUpperCase()}?name=${encodeURIComponent(userName.trim())}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden bg-booth-cream">
      {/* Decorative background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-booth-peach/30 rounded-full blur-[100px] -z-10"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-booth-beige/40 rounded-full blur-[100px] -z-10"></div>
      
      <div className="max-w-md w-full flex flex-col items-center space-y-10">
        
        <div className="text-center space-y-4">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-booth-beige rounded-full flex items-center justify-center shadow-lg border-2 border-white">
              <Camera size={40} className="text-booth-brown" strokeWidth={1.5} />
            </div>
          </div>
          <h1 className="text-5xl md:text-6xl text-booth-brown font-serif tracking-tight font-medium">Together Booth</h1>
          <p className="text-lg text-booth-brown/80 font-serif italic max-w-sm mx-auto">
            A tiny photo booth for two, no matter how far apart.
          </p>
        </div>

        <div className="w-full bg-white/70 backdrop-blur-md p-8 rounded-3xl shadow-xl shadow-booth-brown/5 border border-white/50 space-y-8 relative z-20">
          
          <div className="space-y-2">
            <label className="text-booth-brown/80 font-medium pl-2">Your Name</label>
            <div className="relative">
              <User size={20} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-booth-brown/40 pointer-events-none" />
              <input 
                type="text" 
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Enter your name"
                className="w-full bg-white/50 border border-booth-brown/20 text-booth-brown placeholder:text-booth-brown/40 py-4 pl-12 pr-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-booth-peach transition-all font-medium"
              />
            </div>
          </div>

          <button 
            type="button"
            onClick={(e) => {
              if (!userName.trim()) {
                alert("Please enter your name first!");
                return;
              }
              handleCreateBooth();
            }}
            className="w-full group relative flex items-center justify-center space-x-3 bg-booth-brown text-booth-cream py-4 px-6 rounded-2xl hover:bg-booth-dark transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-md"
          >
            <Heart size={20} className="group-hover:animate-pulse pointer-events-none" />
            <span className="font-medium text-lg pointer-events-none">Create a Booth</span>
          </button>

          <div className="relative flex items-center py-2">
            <div className="flex-grow border-t border-booth-brown/20"></div>
            <span className="flex-shrink-0 mx-4 text-booth-brown/40 font-serif italic text-sm">or join one</span>
            <div className="flex-grow border-t border-booth-brown/20"></div>
          </div>

          <form onSubmit={(e) => {
            e.preventDefault();
            if (!userName.trim()) {
              alert("Please enter your name first!");
              return;
            }
            if (!roomCode.trim()) {
              alert("Please enter a room code!");
              return;
            }
            handleJoinBooth(e);
          }} className="space-y-4">
            <div className="relative">
              <Users size={20} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-booth-brown/40 pointer-events-none" />
              <input 
                type="text" 
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value)}
                placeholder="Enter Room Code"
                className="w-full bg-white/50 border border-booth-brown/20 text-booth-brown placeholder:text-booth-brown/40 py-4 pl-12 pr-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-booth-peach transition-all uppercase tracking-widest font-medium"
              />
            </div>
            <button 
              type="submit"
              className="w-full bg-booth-beige text-booth-brown py-4 px-6 rounded-2xl hover:bg-booth-peach transition-all duration-300 font-medium text-lg shadow-sm"
            >
              Join Booth
            </button>
          </form>

        </div>
      </div>
      
      <div className="mt-16 text-booth-brown/50 text-sm font-serif">
        Made with love • Works best on desktop or horizontal mobile
      </div>
    </div>
  );
}
