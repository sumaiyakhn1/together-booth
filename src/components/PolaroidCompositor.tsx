'use client';

import { useEffect, useRef, useState } from 'react';
import { Download, RefreshCcw } from 'lucide-react';

interface PolaroidCompositorProps {
  localVideo: HTMLVideoElement | null;
  remoteVideo: HTMLVideoElement | null;
  onReset: () => void;
}

export default function PolaroidCompositor({ localVideo, remoteVideo, onReset }: PolaroidCompositorProps) {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!localVideo || !remoteVideo) return;

    const generateComposite = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const CANVAS_WIDTH = 1200;
      const CANVAS_HEIGHT = 1440;
      canvas.width = CANVAS_WIDTH;
      canvas.height = CANVAS_HEIGHT;

      // Paper background
      ctx.fillStyle = '#FDFBF7';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      const MARGIN_SIDE = 80;
      const MARGIN_TOP = 80;
      const PHOTO_WIDTH = CANVAS_WIDTH - (MARGIN_SIDE * 2);
      const PHOTO_HEIGHT = 1040;
      
      // Photo area background
      ctx.fillStyle = '#1A1A1A';
      ctx.fillRect(MARGIN_SIDE, MARGIN_TOP, PHOTO_WIDTH, PHOTO_HEIGHT);

      try {
        const halfWidth = PHOTO_WIDTH / 2;
        
        const drawCover = (video: HTMLVideoElement, x: number, y: number, w: number, h: number) => {
          if (video.videoWidth === 0 || video.videoHeight === 0) return;
          const scale = Math.max(w / video.videoWidth, h / video.videoHeight);
          const drawW = video.videoWidth * scale;
          const drawH = video.videoHeight * scale;
          const offsetX = x + (w - drawW) / 2;
          const offsetY = y + (h - drawH) / 2;
          ctx.drawImage(video, offsetX, offsetY, drawW, drawH);
        };

        // Draw local (Left)
        ctx.save();
        ctx.beginPath();
        ctx.rect(MARGIN_SIDE, MARGIN_TOP, halfWidth, PHOTO_HEIGHT);
        ctx.clip();
        ctx.translate(MARGIN_SIDE + halfWidth, 0);
        ctx.scale(-1, 1);
        drawCover(localVideo, -MARGIN_SIDE, MARGIN_TOP, halfWidth, PHOTO_HEIGHT);
        ctx.restore();

        // Draw remote (Right)
        ctx.save();
        ctx.beginPath();
        ctx.rect(MARGIN_SIDE + halfWidth, MARGIN_TOP, halfWidth, PHOTO_HEIGHT);
        ctx.clip();
        drawCover(remoteVideo, MARGIN_SIDE + halfWidth, MARGIN_TOP, halfWidth, PHOTO_HEIGHT);
        ctx.restore();

        // Vintage overlay
        ctx.fillStyle = 'rgba(162, 128, 92, 0.15)';
        ctx.fillRect(MARGIN_SIDE, MARGIN_TOP, PHOTO_WIDTH, PHOTO_HEIGHT);

        const gradient = ctx.createRadialGradient(
          CANVAS_WIDTH / 2, MARGIN_TOP + PHOTO_HEIGHT / 2, PHOTO_HEIGHT / 4,
          CANVAS_WIDTH / 2, MARGIN_TOP + PHOTO_HEIGHT / 2, PHOTO_HEIGHT
        );
        gradient.addColorStop(0, 'rgba(0,0,0,0)');
        gradient.addColorStop(1, 'rgba(0,0,0,0.4)');
        ctx.fillStyle = gradient;
        ctx.fillRect(MARGIN_SIDE, MARGIN_TOP, PHOTO_WIDTH, PHOTO_HEIGHT);

        // Text
        ctx.fillStyle = '#2A2A2A';
        ctx.font = 'italic 500 64px "Playfair Display", serif';
        ctx.textAlign = 'center';
        
        const date = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
        ctx.fillText('until next time ♡', CANVAS_WIDTH / 2, MARGIN_TOP + PHOTO_HEIGHT + 130);
        
        ctx.font = '32px "Inter", sans-serif';
        ctx.fillStyle = '#888888';
        ctx.fillText(date, CANVAS_WIDTH / 2, MARGIN_TOP + PHOTO_HEIGHT + 190);

        setPhotoUrl(canvas.toDataURL('image/jpeg', 0.95));
      } catch (err) {
        console.error("Failed to generate composite", err);
      }
    };

    generateComposite();
  }, [localVideo, remoteVideo]);

  if (!photoUrl) {
    return (
      <div className="absolute inset-0 z-50 flex items-center justify-center bg-booth-cream">
        <div className="animate-pulse text-booth-brown font-serif text-2xl">
          Developing your photo...
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 z-50 bg-black/40 backdrop-blur-md flex flex-col items-center justify-center p-6 overflow-y-auto">
      <div className="max-w-sm md:max-w-md w-full bg-white p-4 pb-8 md:p-6 md:pb-12 rounded-sm polaroid-shadow rotate-1 my-8 transform transition-transform hover:rotate-0">
        <img src={photoUrl} alt="Polaroid Result" className="w-full h-auto object-cover border border-gray-100" />
      </div>

      <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-6 pb-12">
        <a 
          href={photoUrl} 
          download={`together-booth-${Date.now()}.jpg`}
          className="flex items-center justify-center space-x-2 bg-booth-cream text-booth-dark px-8 py-3 rounded-full font-medium hover:bg-white transition-colors shadow-lg"
        >
          <Download size={20} />
          <span>Save Photo</span>
        </a>
        
        <button 
          onClick={onReset}
          className="flex items-center justify-center space-x-2 bg-booth-brown/80 text-booth-cream px-8 py-3 rounded-full font-medium hover:bg-booth-brown transition-colors"
        >
          <RefreshCcw size={20} />
          <span>Take Another</span>
        </button>
      </div>
    </div>
  );
}
