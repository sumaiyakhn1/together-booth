'use client';

import { useEffect, useState, use } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { LiveKitRoom } from '@livekit/components-react';
import BoothInterface from '@/components/BoothInterface';

export default function RoomPage({ params }: { params: Promise<{ roomId: string }> }) {
  const resolvedParams = use(params);
  const roomId = resolvedParams.roomId;
  
  const searchParams = useSearchParams();
  const userName = searchParams.get('name') || 'Guest';
  const router = useRouter();

  const [token, setToken] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const resp = await fetch('/api/livekit/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ room: roomId, username: userName }),
        });
        const data = await resp.json();
        if (data.token) {
          setToken(data.token);
        } else {
          console.error(data.error);
        }
      } catch (e) {
        console.error(e);
      }
    })();
  }, [roomId, userName]);

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-booth-cream text-booth-brown font-serif text-xl animate-pulse">
        Preparing booth...
      </div>
    );
  }

  return (
    <LiveKitRoom
      video={true}
      audio={false}
      token={token}
      serverUrl={process.env.NEXT_PUBLIC_LIVEKIT_URL}
      data-lk-theme="default"
      style={{ height: '100dvh', width: '100%', backgroundColor: '#FDFBF7' }}
      onDisconnected={() => router.push('/')}
    >
      <BoothInterface roomId={roomId} userName={userName} />
    </LiveKitRoom>
  );
}
