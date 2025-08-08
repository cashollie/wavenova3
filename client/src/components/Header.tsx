import { useState } from 'react';
import { Link } from 'wouter';
import { Search, Heart, ShoppingCart, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function Header() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, isLoading } = useAuth();

  const { data: favorites = [] } = useQuery({
    queryKey: ['/api/favorites'],
    enabled: isAuthenticated,
  });

  const { data: cart = [] } = useQuery({
    queryKey: ['/api/cart'],
    enabled: isAuthenticated,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/browse?search=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  return (
    <header className="bg-wave-gray border-b border-wave-light sticky top-0 z-50 backdrop-blur-sm bg-opacity-95">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-wave-purple to-wave-cyan rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L13.09 8.26L19 7L14.74 12L19 17L13.09 15.74L12 22L10.91 15.74L5 17L9.26 12L5 7L10.91 8.26L12 2Z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-wave-purple to-wave-cyan bg-clip-text text-transparent">
              Wave Nova
            </h1>
          </Link>

          {/* Search Bar - Desktop */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <form onSubmit={handleSearch} className="relative w-full">
              <Input
                type="text"
                placeholder="Buscar samples, presets, MIDI..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-wave-medium border-wave-light text-white placeholder:text-gray-400 focus:ring-wave-purple focus:border-wave-purple pl-10"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            </form>
          </div>

          {/* User Actions */}
          <div className="flex items-center space-x-4">
            {/* Mobile Menu Toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden text-gray-400 hover:text-white"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center space-x-4">
              {isAuthenticated && (
                <>
                  <Link href="/favorites">
                    <Button variant="ghost" size="icon" className="relative text-gray-400 hover:text-wave-purple">
                      <Heart className="w-5 h-5" />
                      {favorites.length > 0 && (
                        <span className="absolute -top-2 -right-2 bg-wave-orange text-xs rounded-full w-5 h-5 flex items-center justify-center">
                          {favorites.length}
                        </span>
                      )}
                    </Button>
                  </Link>
                  <Link href="/cart">
                    <Button variant="ghost" size="icon" className="relative text-gray-400 hover:text-wave-cyan">
                      <ShoppingCart className="w-5 h-5" />
                      {cart.length > 0 && (
                        <span className="absolute -top-2 -right-2 bg-wave-orange text-xs rounded-full w-5 h-5 flex items-center justify-center">
                          {cart.length}
                        </span>
                      )}
                    </Button>
                  </Link>
                </>
              )}

              {isLoading ? (
                <div className="w-8 h-8 bg-wave-medium rounded-full animate-pulse" />
              ) : isAuthenticated && user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-full">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={user.profileImageUrl || undefined} alt={user.firstName || 'User'} />
                        <AvatarFallback className="bg-wave-purple text-white">
                          {user.firstName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="bg-wave-gray border-wave-light text-white">
                    <DropdownMenuItem asChild>
                      <Link href="/profile">Meu Perfil</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/downloads">Meus Downloads</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/favorites">Favoritos</Link>
                    </DropdownMenuItem>
                    {user.isAdmin && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link href="/admin">Painel Admin</Link>
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <a href="/api/logout">Sair</a>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button asChild className="bg-wave-purple hover:bg-purple-600">
                  <a href="/api/login">Login</a>
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Search */}
        <div className="md:hidden mt-4">
          <form onSubmit={handleSearch} className="relative">
            <Input
              type="text"
              placeholder="Buscar samples, presets, MIDI..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-wave-medium border-wave-light text-white placeholder:text-gray-400 focus:ring-wave-purple focus:border-wave-purple pl-10"
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          </form>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden mt-4 pt-4 border-t border-wave-light">
            <div className="flex flex-col space-y-2">
              {isAuthenticated ? (
                <>
                  <Link href="/profile">
                    <Button variant="ghost" className="w-full justify-start text-gray-300 hover:text-white">
                      Meu Perfil
                    </Button>
                  </Link>
                  <Link href="/favorites">
                    <Button variant="ghost" className="w-full justify-start text-gray-300 hover:text-white">
                      Favoritos ({favorites.length})
                    </Button>
                  </Link>
                  <Link href="/cart">
                    <Button variant="ghost" className="w-full justify-start text-gray-300 hover:text-white">
                      Carrinho ({cart.length})
                    </Button>
                  </Link>
                  <Link href="/downloads">
                    <Button variant="ghost" className="w-full justify-start text-gray-300 hover:text-white">
                      Meus Downloads
                    </Button>
                  </Link>
                  {user?.isAdmin && (
                    <Link href="/admin">
                      <Button variant="ghost" className="w-full justify-start text-gray-300 hover:text-white">
                        Painel Admin
                      </Button>
                    </Link>
                  )}
                  <Button variant="ghost" className="w-full justify-start text-gray-300 hover:text-white" asChild>
                    <a href="/api/logout">Sair</a>
                  </Button>
                </>
              ) : (
                <Button className="bg-wave-purple hover:bg-purple-600" asChild>
                  <a href="/api/login">Login</a>
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
