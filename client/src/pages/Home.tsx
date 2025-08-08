import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import Layout from '@/components/Layout';
import ProductCard from '@/components/ProductCard';
import { useQuery } from '@tanstack/react-query';
import { useAudioPlayer } from '@/hooks/useAudioPlayer';
import { ProductWithFavorites } from '@shared/schema';
import { Skeleton } from '@/components/ui/skeleton';
import { Music } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';

export default function Home() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const audioPlayer = useAudioPlayer();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "Faça login para acessar esta página. Redirecionando...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: featuredProducts = [], isLoading: productsLoading } = useQuery({
    queryKey: ['/api/products/featured'],
    enabled: isAuthenticated,
  });

  const { data: favorites = [] } = useQuery({
    queryKey: ['/api/favorites'],
    enabled: isAuthenticated,
  });

  const handlePlayPreview = (product: ProductWithFavorites) => {
    audioPlayer.playTrack(product);
  };

  if (!isAuthenticated) {
    return <div className="min-h-screen bg-wave-dark flex items-center justify-center">
      <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-wave-purple"></div>
    </div>;
  }

  return (
    <Layout>
      {/* Hero Section for Logged In Users */}
      <section className="py-12 bg-gradient-to-br from-wave-gray to-wave-medium">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h2 className="text-4xl font-bold mb-4">
              Bem-vindo de volta à <span className="bg-gradient-to-r from-wave-purple to-wave-cyan bg-clip-text text-transparent">Wave Nova</span>
            </h2>
            <p className="text-gray-300 text-lg mb-8">
              Continue criando suas obras-primas musicais
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button asChild className="bg-wave-purple hover:bg-purple-600">
                <Link href="/browse">Explorar Catálogo</Link>
              </Button>
              <Button asChild variant="outline" className="border-wave-cyan text-wave-cyan hover:bg-wave-cyan hover:text-wave-dark">
                <Link href="/favorites">Meus Favoritos ({favorites.length})</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-wave-dark">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-3xl font-bold">Produtos em Destaque</h3>
            <Button asChild variant="outline" className="border-wave-purple text-wave-purple hover:bg-wave-purple hover:text-white">
              <Link href="/browse">Ver Todos</Link>
            </Button>
          </div>

          {productsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-wave-gray rounded-xl overflow-hidden border border-wave-light">
                  <Skeleton className="w-full h-48 bg-wave-medium" />
                  <div className="p-5 space-y-3">
                    <Skeleton className="h-5 w-3/4 bg-wave-medium" />
                    <Skeleton className="h-4 w-full bg-wave-medium" />
                    <div className="flex justify-between">
                      <Skeleton className="h-6 w-20 bg-wave-medium" />
                      <Skeleton className="h-6 w-16 bg-wave-medium" />
                    </div>
                    <div className="flex justify-between">
                      <Skeleton className="h-9 w-20 bg-wave-medium" />
                      <div className="flex gap-2">
                        <Skeleton className="h-9 w-9 bg-wave-medium" />
                        <Skeleton className="h-9 w-9 bg-wave-medium" />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : featuredProducts.length === 0 ? (
            <div className="text-center py-16">
              <Music className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">Nenhum produto encontrado</p>
              <p className="text-gray-500 text-sm mt-2">Produtos serão adicionados em breve</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {featuredProducts.map((product: ProductWithFavorites) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onPlayPreview={handlePlayPreview}
                  isPlaying={audioPlayer.currentTrack?.id === product.id && audioPlayer.isPlaying}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Quick Actions */}
      <section className="py-12 bg-wave-gray">
        <div className="container mx-auto px-4">
          <h3 className="text-2xl font-bold mb-8 text-center">Acesso Rápido</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button asChild variant="outline" className="h-20 flex flex-col space-y-2 border-wave-light hover:border-wave-purple">
              <Link href="/downloads">
                <div className="text-center">
                  <Music className="w-6 h-6 mx-auto" />
                  <span className="text-sm">Downloads</span>
                </div>
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-20 flex flex-col space-y-2 border-wave-light hover:border-wave-cyan">
              <Link href="/favorites">
                <div className="text-center">
                  <svg className="w-6 h-6 mx-auto" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                  </svg>
                  <span className="text-sm">Favoritos</span>
                </div>
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-20 flex flex-col space-y-2 border-wave-light hover:border-wave-orange">
              <Link href="/browse?genre=Hip Hop">
                <div className="text-center">
                  <svg className="w-6 h-6 mx-auto" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
                  </svg>
                  <span className="text-sm">Hip Hop</span>
                </div>
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-20 flex flex-col space-y-2 border-wave-light hover:border-wave-purple">
              <Link href="/profile">
                <div className="text-center">
                  <svg className="w-6 h-6 mx-auto" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                  </svg>
                  <span className="text-sm">Perfil</span>
                </div>
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </Layout>
  );
}
