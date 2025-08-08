import { Link, useLocation } from 'wouter';
import { Home, Download, Music, Guitar, Sliders, Keyboard } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/browse', label: 'Navegar', icon: Home },
  { href: '/downloads', label: 'Meus Downloads', icon: Download },
  { href: '/genres', label: 'Gêneros', icon: Music },
  { href: '/instruments', label: 'Instrumentos', icon: Guitar },
  { href: '/presets', label: 'Presets', icon: Sliders },
  { href: '/midi', label: 'MIDI', icon: Keyboard },
];

export default function Navigation() {
  const [location] = useLocation();

  return (
    <nav className="bg-wave-gray border-b border-wave-light">
      <div className="container mx-auto px-4">
        <div className="flex items-center space-x-8 overflow-x-auto py-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href || (location === '/' && item.href === '/browse');
            
            return (
              <Link key={item.href} href={item.href}>
                <a className={cn(
                  "whitespace-nowrap flex items-center space-x-2 pb-3 px-2 transition-colors duration-200",
                  isActive 
                    ? "text-wave-purple font-medium border-b-2 border-wave-purple" 
                    : "text-gray-400 hover:text-white border-b-2 border-transparent"
                )}>
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </a>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
