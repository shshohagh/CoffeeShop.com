import React, { useState } from 'react';
import { X, Play, Pause, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { IMAGES } from '../lib/images';

export const VideoModal: React.FC = () => {
  const { isVideoModalOpen, closeVideoModal } = useCart();
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);

  if (!isVideoModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#1A1615] rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl border border-white/10 relative text-white">
        <button
          onClick={closeVideoModal}
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Cinematic Video Showcase Container */}
        <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
          <img
            src={IMAGES.heroCappuccinoLatteArt}
            alt="Artisanal coffee brewing showcase"
            className="w-full h-full object-cover scale-105 filter brightness-90 animate-pulse duration-3000"
          />

          {/* Video Overlay Scrim */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/40" />

          {/* Central Play/Pause Watermark */}
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="absolute z-10 w-16 h-16 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/30 text-white flex items-center justify-center transition-transform hover:scale-110 active:scale-95"
          >
            {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current pl-1" />}
          </button>

          {/* Video Title in Frame */}
          <div className="absolute top-6 left-6 z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-xs font-semibold text-[#D4B28C]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>The Art of Roasting</span>
            </div>
            <h3 className="font-display font-bold text-xl sm:text-2xl text-white mt-2 drop-shadow-md">
              From Soil to Sip: Our Craft
            </h3>
          </div>

          {/* Bottom Player Controls */}
          <div className="absolute bottom-4 left-6 right-6 z-10 flex items-center justify-between text-xs text-white/80">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="hover:text-white"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <span>01:24 / 03:45</span>
            </div>

            {/* Scrub bar */}
            <div className="flex-1 mx-4 h-1 bg-white/30 rounded-full overflow-hidden">
              <div className="w-2/5 h-full bg-[#B86B35] rounded-full" />
            </div>

            <button
              onClick={() => setIsMuted(!isMuted)}
              className="hover:text-white"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Video Description bar */}
        <div className="p-6 bg-[#241F1D] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h4 className="font-display font-semibold text-sm text-white">
              Behind the Counter at CoffeeShop.com
            </h4>
            <p className="text-xs text-white/60 mt-0.5">
              Watch our baristas calibrate the daily espresso grind and pour silky tulip microfoam.
            </p>
          </div>
          <button
            onClick={closeVideoModal}
            className="px-5 py-2 rounded-full bg-[#B86B35] hover:bg-[#A35D2C] text-white text-xs font-semibold shrink-0"
          >
            Explore Menu Now
          </button>
        </div>

      </div>
    </div>
  );
};
