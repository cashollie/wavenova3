import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Layout from '@/components/Layout';
import ProductCard from '@/components/ProductCard';
import PricingPlans from '@/components/PricingPlans';
import { useQuery } from '@tanstack/react-query';
import { useAudioPlayer } from '@/hooks/useAudioPlayer';
import { ProductWithFavorites } from '@shared/schema';
import { Skeleton } from '@/components/ui/skeleton';
import { Music, Instagram, Twitter, Youtube, Send } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function Landing() {
  const audioPlayer = useAudioPlayer();
  
  const { data: featuredProducts = [], isLoading } = useQuery({
    queryKey: ['/api/products/featured'],
  });

  const handlePlayPreview = (product: ProductWithFavorites) => {
    audioPlayer.playTrack(product);
  };

  return (
    <Layout showNavigation={false}>
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 bg-gradient-to-br from-wave-gray via-wave-medium to-wave-gray">
        <div className="absolute inset-0 opacity-20">
          <img 
            src="https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080" 
            alt="Music production studio" 
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative container mx-auto px-4 text-center">
          <h2 className="text-5xl md:text-7xl font-bold mb-6">
            <span className="bg-gradient-to-r from-wave-purple via-wave-cyan to-wave-orange bg-clip-text text-transparent">
              Eleve Sua Produção
            </span>
          </h2>
          <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto">
            Descubra samples exclusivos, presets únicos e ferramentas profissionais para transformar suas ideias em hits
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button asChild className="bg-gradient-to-r from-wave-purple to-wave-cyan px-8 py-4 rounded-lg font-semibold text-lg hover:shadow-2xl hover:shadow-wave-purple/25 transition-all duration-300 transform hover:scale-105">
              <a href="/api/login">Explorar Catálogo</a>
            </Button>
            <Button asChild variant="outline" className="border-2 border-wave-purple text-wave-purple hover:bg-wave-purple hover:text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300">
              <Link href="#pricing">Planos Premium</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-wave-dark">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-3xl font-bold">Produtos em Destaque</h3>
            <Button asChild variant="outline" className="border-wave-purple text-wave-purple hover:bg-wave-purple hover:text-white">
              <a href="/api/login">Ver Todos</a>
            </Button>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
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
              <p className="text-gray-500 text-sm mt-2">Volte mais tarde para conferir novos lançamentos</p>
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

      {/* Pricing Plans */}
      <div id="pricing">
        <PricingPlans />
      </div>

      {/* Footer */}
      <footer className="bg-wave-gray border-t border-wave-light py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 bg-gradient-to-r from-wave-purple to-wave-cyan rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2L13.09 8.26L19 7L14.74 12L19 17L13.09 15.74L12 22L10.91 15.74L5 17L9.26 12L5 7L10.91 8.26L12 2Z" />
                  </svg>
                </div>
                <h5 className="text-xl font-bold">Wave Nova</h5>
              </div>
              <p className="text-gray-400 mb-4">
                A plataforma definitiva para produtores musicais encontrarem samples, presets e ferramentas únicas.
              </p>
              <div className="flex space-x-4">
                <Button variant="ghost" size="icon" className="text-gray-400 hover:text-wave-purple">
                  <Instagram className="w-5 h-5" />
                </Button>
                <Button variant="ghost" size="icon" className="text-gray-400 hover:text-wave-cyan">
                  <Twitter className="w-5 h-5" />
                </Button>
                <Button variant="ghost" size="icon" className="text-gray-400 hover:text-wave-orange">
                  <Youtube className="w-5 h-5" />
                </Button>
              </div>
            </div>

            <div>
              <h6 className="font-semibold mb-4">Produtos</h6>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Sample Packs</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Drum Kits</a></li>
                <li><a href="#" className="hover:text-white transition-colors">MIDI Packs</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Presets</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Instrumentos</a></li>
              </ul>
            </div>

            <div>
              <h6 className="font-semibold mb-4">Suporte</h6>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Central de Ajuda</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contato</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Termos de Uso</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Política de Privacidade</a></li>
              </ul>
            </div>

            <div>
              <h6 className="font-semibold mb-4">Newsletter</h6>
              <p className="text-gray-400 mb-4">Receba os lançamentos mais recentes</p>
              <div className="flex">
                <Input
                  type="email" 
                  placeholder="Seu email" 
                  className="flex-1 bg-wave-medium border-wave-light text-white placeholder:text-gray-400 focus:ring-wave-purple focus:border-wave-purple rounded-r-none"
                />
                <Button className="bg-wave-purple hover:bg-purple-600 rounded-l-none">
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="border-t border-wave-light mt-8 pt-8 text-center">
            <p className="text-gray-400">© 2024 Wave Nova. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </Layout>
  );
}
