'use client';

import { useEffect, useRef, useState } from 'react';
import { 
  useLocalParticipant, 
  useRemoteParticipants,
  useTracks,
  useDataChannel,
} from '@livekit/components-react';
import { Track } from 'livekit-client';
import { Camera, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import PolaroidCompositor from './PolaroidCompositor';

export default function BoothInterface({ roomId, userName }: { roomId: string, userName: string }) {
  const router = useRouter();

  // 1. Get Local & Remote Participants
  const { localParticipant } = useLocalParticipant();
  const remoteParticipants = useRemoteParticipants();
  const remoteParticipant = remoteParticipants[0]; // Expecting at most 1 other person

  // 2. Fetch Video Tracks
  const localTracks = useTracks([Track.Source.Camera]).filter(t => t.participant.identity === localParticipant.identity);
  const remoteTracks = useTracks([Track.Source.Camera]).filter(t => remoteParticipant && t.participant.identity === remoteParticipant.identity);

  const localTrack = localTracks.length > 0 ? localTracks[0] : null;
  const remoteTrack = remoteTracks.length > 0 ? remoteTracks[0] : null;

  // Video Element Refs
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  // Sync state
  const [countdownStatus, setCountdownStatus] = useState<'idle' | 'counting' | 'flash' | 'done'>('idle');
  const [countdownValue, setCountdownValue] = useState(3);

  // Data Channel for synchronizing capture
  const { send } = useDataChannel('sync-channel', (msg) => {
    const data = new TextDecoder().decode(msg.payload);
    if (data === 'START_COUNTDOWN') {
      startCountdownSequence();
    }
  });

  // Automatically attach LiveKit tracks to HTMLVideoElements
  useEffect(() => {
    if (localTrack?.publication?.track && localVideoRef.current) {
      localTrack.publication.track.attach(localVideoRef.current);
    }
    return () => {
      localTrack?.publication?.track?.detach(localVideoRef.current!);
    };
  }, [localTrack]);

  useEffect(() => {
    if (remoteTrack?.publication?.track && remoteVideoRef.current) {
      remoteTrack.publication.track.attach(remoteVideoRef.current);
    }
    return () => {
      remoteTrack?.publication?.track?.detach(remoteVideoRef.current!);
    };
  }, [remoteTrack]);

  // Logic
  const isRoomReady = !!localTrack && !!remoteTrack;

  const triggerCapture = () => {
    if (!isRoomReady || countdownStatus !== 'idle') return;
    const encoder = new TextEncoder();
    send(encoder.encode('START_COUNTDOWN'), { reliable: true });
    startCountdownSequence(); // Start locally too
  };

  const startCountdownSequence = () => {
    setCountdownStatus('counting');
    setCountdownValue(3);
    let counter = 3;
    
    const interval = setInterval(() => {
      counter -= 1;
      if (counter > 0) {
        setCountdownValue(counter);
      } else {
        clearInterval(interval);
        setCountdownStatus('flash');
        setTimeout(() => setCountdownStatus('done'), 1000); // 1 second flash
      }
    }, 1000);
  };

  return (
    <div className="flex flex-col h-full w-full relative">
      
      {/* Result Overlay */}
      {countdownStatus === 'done' && (
        <PolaroidCompositor 
          localVideo={localVideoRef.current}
          remoteVideo={remoteVideoRef.current}
          onReset={() => setCountdownStatus('idle')}
        />
      )}

      {/* Header */}
      <header className="flex items-center justify-between z-10 mb-8 p-4 md:p-8">
        <button 
          onClick={() => router.push('/')}
          className="flex items-center space-x-2 text-booth-brown/60 hover:text-booth-brown transition-colors"
        >
          <ArrowLeft size={20} />
          <span className="font-medium">Leave Booth</span>
        </button>

        <div className="flex items-center space-x-3 bg-white/50 backdrop-blur-sm px-4 py-2 rounded-full border border-booth-brown/10">
          <span className="font-serif text-booth-brown/60">Room</span>
          <span className="font-mono font-bold tracking-widest text-booth-brown">{roomId}</span>
        </div>
      </header>

      {/* Main Video Area */}
      <main className="flex-1 flex flex-col items-center justify-center max-w-5xl mx-auto w-full relative z-10 px-4 md:px-8">
        <div className="w-full flex flex-col md:flex-row gap-6 md:gap-8 justify-center items-center">
          
          {/* Local User */}
          <div className="w-full md:w-1/2 aspect-[3/4] max-w-[400px] relative bg-booth-beige/30 rounded-3xl overflow-hidden shadow-lg border border-white/50">
            <video 
              ref={localVideoRef} 
              autoPlay 
              playsInline 
              muted 
              className={`w-full h-full object-cover transform scale-x-[-1] transition-opacity duration-500 ${localTrack ? 'opacity-100' : 'opacity-0'}`}
            />
            {!localTrack && (
              <div className="absolute inset-0 flex items-center justify-center text-booth-brown/50 font-serif italic">
                Starting camera...
              </div>
            )}
            <div className="absolute bottom-4 left-4 bg-black/30 backdrop-blur-md px-3 py-1 rounded-full text-white text-xs font-medium z-10">
              You - {userName}
            </div>
          </div>

          {/* Remote User */}
          <div className="w-full md:w-1/2 aspect-[3/4] max-w-[400px] relative bg-booth-beige/30 rounded-3xl overflow-hidden shadow-lg border border-white/50">
            <video 
              ref={remoteVideoRef} 
              autoPlay 
              playsInline 
              className={`w-full h-full object-cover transition-opacity duration-500 ${remoteTrack ? 'opacity-100' : 'opacity-0'}`}
            />
            {!remoteTrack && (
              <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4 p-6 text-center">
                <div className="w-16 h-16 rounded-full border-2 border-dashed border-booth-brown/30 flex items-center justify-center animate-pulse">
                  <Camera size={24} className="text-booth-brown/40" />
                </div>
                <div>
                  <p className="text-booth-brown/80 font-serif italic mb-1">{remoteParticipant?.identity || 'Waiting for someone...'}</p>
                  <p className="text-sm text-booth-brown/50">Share the link or room code.</p>
                </div>
              </div>
            )}
            {remoteTrack && (
              <div className="absolute bottom-4 left-4 bg-black/30 backdrop-blur-md px-3 py-1 rounded-full text-white text-xs font-medium z-10">
                {remoteParticipant?.identity || 'Guest'}
              </div>
            )}
          </div>
        </div>

        {/* Capture Button */}
        <div className="mt-12 mb-8 h-24 flex items-center justify-center">
          {countdownStatus === 'counting' ? (
            <div className="text-8xl font-serif text-booth-brown countdown-pulse drop-shadow-sm">
              {countdownValue}
            </div>
          ) : (
            <button
              onClick={triggerCapture}
              disabled={!isRoomReady || countdownStatus !== 'idle'}
              className="w-20 h-20 bg-booth-brown rounded-full flex items-center justify-center shadow-xl text-booth-cream hover:bg-booth-dark transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 active:scale-95"
            >
              <div className="w-16 h-16 border-2 border-booth-cream/30 rounded-full flex items-center justify-center pointer-events-none">
                <Camera size={28} />
              </div>
            </button>
          )}
        </div>
      </main>

      {/* Flash overlay */}
      {countdownStatus === 'flash' && (
        <div className="absolute inset-0 z-50 pointer-events-none flash-animation" />
      )}
    </div>
  );
}
