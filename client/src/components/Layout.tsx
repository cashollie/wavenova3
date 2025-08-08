import { ReactNode } from 'react';
import Header from './Header';
import Navigation from './Navigation';
import AudioPlayer from './AudioPlayer';
import { useAudioPlayer } from '@/hooks/useAudioPlayer';

interface LayoutProps {
  children: ReactNode;
  showNavigation?: boolean;
}

export default function Layout({ children, showNavigation = true }: LayoutProps) {
  const audioPlayer = useAudioPlayer();

  return (
    <div className="min-h-screen bg-wave-dark text-white font-inter">
      <Header />
      {showNavigation && <Navigation />}
      <main className="relative">
        {children}
      </main>
      {audioPlayer.isPlayerVisible && <AudioPlayer {...audioPlayer} />}
    </div>
  );
}
