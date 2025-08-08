import { X, SkipBack, SkipForward, Heart, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import { ProductWithFavorites } from '@shared/schema';
import { Play, Pause, Music } from 'lucide-react';

interface AudioPlayerProps {
  currentTrack: ProductWithFavorites | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  formatTime: (time: number) => string;
  togglePlayPause: () => void;
  seek: (time: number) => void;
  closePlayer: () => void;
}

export default function AudioPlayer({
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  formatTime,
  togglePlayPause,
  seek,
  closePlayer,
}: AudioPlayerProps) {
  if (!currentTrack) return null;

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

  const handleProgressChange = (value: number[]) => {
    const newTime = (value[0] / 100) * duration;
    seek(newTime);
  };

  return (
    <div className="fixed bottom-6 left-6 right-6 bg-wave-gray border border-wave-light rounded-xl shadow-2xl z-50 p-4 transform translate-y-0 transition-all duration-300">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {/* Current track thumbnail */}
          <div className="w-12 h-12 bg-wave-medium rounded-lg flex items-center justify-center flex-shrink-0">
            {currentTrack.imageUrl ? (
              <img 
                src={currentTrack.imageUrl} 
                alt={currentTrack.name}
                className="w-full h-full object-cover rounded-lg"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  target.nextElementSibling?.classList.remove('hidden');
                }}
              />
            ) : null}
            <Music className="w-6 h-6 text-wave-purple" />
          </div>
          
          <div className="min-w-0">
            <h5 className="font-semibold text-sm truncate max-w-[200px] md:max-w-none">
              {currentTrack.name}
            </h5>
            <p className="text-gray-400 text-xs truncate">Wave Nova</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {/* Player Controls */}
          <Button 
            variant="ghost" 
            size="icon"
            className="text-gray-400 hover:text-white transition-colors hidden md:flex"
            disabled
          >
            <SkipBack className="w-4 h-4" />
          </Button>
          
          <Button 
            variant="default"
            size="icon"
            onClick={togglePlayPause}
            className="w-10 h-10 bg-wave-purple hover:bg-purple-600 rounded-full flex items-center justify-center transition-colors duration-200"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </Button>
          
          <Button 
            variant="ghost" 
            size="icon"
            className="text-gray-400 hover:text-white transition-colors hidden md:flex"
            disabled
          >
            <SkipForward className="w-4 h-4" />
          </Button>

          {/* Action Buttons */}
          <Button 
            variant="ghost" 
            size="icon"
            className={cn(
              "text-gray-400 transition-colors hidden sm:flex",
              currentTrack.isFavorited 
                ? "text-wave-orange hover:text-orange-400" 
                : "hover:text-wave-orange"
            )}
          >
            <Heart className={cn("w-4 h-4", currentTrack.isFavorited && "fill-current")} />
          </Button>
          
          <Button 
            variant="ghost" 
            size="icon"
            className="text-gray-400 hover:text-wave-cyan transition-colors hidden sm:flex"
          >
            <ShoppingCart className="w-4 h-4" />
          </Button>
          
          <Button 
            variant="ghost" 
            size="icon"
            onClick={closePlayer}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-3">
        <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
        
        <Slider
          value={[progressPercentage]}
          onValueChange={handleProgressChange}
          max={100}
          step={0.1}
          className="w-full"
          trackClassName="bg-wave-medium"
          rangeClassName="bg-gradient-to-r from-wave-purple to-wave-cyan"
          thumbClassName="bg-white border-2 border-wave-purple w-4 h-4"
        />
      </div>
    </div>
  );
}
