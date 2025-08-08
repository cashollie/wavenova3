import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import Layout from '@/components/Layout';
import ProductCard from '@/components/ProductCard';
import { useQuery } from '@tanstack/react-query';
import { useAudioPlayer } from '@/hooks/useAudioPlayer';
import { ProductWithFavorites } from '@shared/schema';
import { Skeleton } from '@/components/ui/skeleton';
import { Music, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';

export default function Browse() {
  const [location] = useLocation();
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    genre: '',
    limit: 20,
    offset: 0,
  });
  
  const audioPlayer = useAudioPlayer();

  // Parse URL parameters
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setFilters(prev => ({
      ...prev,
      search: params.get('search') || '',
      category: params.get('category') || '',
      genre: params.get('genre') || '',
    }));
  }, [location]);

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['/api/products', filters.search, filters.category, filters.genre, filters.limit, filters.offset],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.category) params.append('category', filters.category);
      if (filters.genre) params.append('genre', filters.genre);
      params.append('limit', filters.limit.toString());
      params.append('offset', filters.offset.toString());
      
      const response = await fetch(`/api/products?${params}`);
      if (!response.ok) throw new Error('Failed to fetch products');
      return response.json();
    },
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['/api/categories'],
  });

  const handlePlayPreview = (product: ProductWithFavorites) => {
    audioPlayer.playTrack(product);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const searchValue = formData.get('search') as string;
    setFilters(prev => ({ ...prev, search: searchValue, offset: 0 }));
    
    const params = new URLSearchParams();
    if (searchValue) params.append('search', searchValue);
    if (filters.category) params.append('category', filters.category);
    if (filters.genre) params.append('genre', filters.genre);
    
    window.history.pushState(null, '', `/browse${params.toString() ? '?' + params.toString() : ''}`);
  };

  const updateFilter = (key: string, value: string) => {
    // Convert "all" back to empty string for filtering logic
    const filterValue = value === "all" ? "" : value;
    setFilters(prev => ({ ...prev, [key]: filterValue, offset: 0 }));
    
    const params = new URLSearchParams();
    const searchVal = key === 'search' ? filterValue : filters.search;
    const categoryVal = key === 'category' ? filterValue : filters.category;
    const genreVal = key === 'genre' ? filterValue : filters.genre;
    
    if (searchVal) params.append('search', searchVal);
    if (categoryVal) params.append('category', categoryVal);
    if (genreVal) params.append('genre', genreVal);
    
    window.history.pushState(null, '', `/browse${params.toString() ? '?' + params.toString() : ''}`);
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      category: '',
      genre: '',
      limit: 20,
      offset: 0,
    });
    window.history.pushState(null, '', '/browse');
  };

  const genres = [
    'Hip Hop', 'Electronic', 'Pop', 'R&B', 'Trap', 'House', 'Techno', 'Ambient', 'Jazz', 'Rock'
  ];

  return (
    <Layout>
      {/* Header */}
      <section className="py-8 bg-wave-gray">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold mb-4">Explorar Produtos</h1>
          <p className="text-gray-400 text-lg">
            Descubra samples, presets e ferramentas para sua produção
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="py-6 bg-wave-medium border-b border-wave-light">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <form onSubmit={handleSearch} className="flex-1">
              <Input
                name="search"
                type="text"
                placeholder="Buscar samples, presets, MIDI..."
                defaultValue={filters.search}
                className="bg-wave-gray border-wave-light text-white placeholder:text-gray-400"
              />
            </form>

            {/* Category Filter */}
            <Select value={filters.category || "all"} onValueChange={(value) => updateFilter('category', value)}>
              <SelectTrigger className="w-full lg:w-48 bg-wave-gray border-wave-light text-white">
                <SelectValue placeholder="Todas as Categorias" />
              </SelectTrigger>
              <SelectContent className="bg-wave-gray border-wave-light text-white">
                <SelectItem value="all">Todas as Categorias</SelectItem>
                {categories.map((category: any) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Genre Filter */}
            <Select value={filters.genre || "all"} onValueChange={(value) => updateFilter('genre', value)}>
              <SelectTrigger className="w-full lg:w-48 bg-wave-gray border-wave-light text-white">
                <SelectValue placeholder="Todos os Gêneros" />
              </SelectTrigger>
              <SelectContent className="bg-wave-gray border-wave-light text-white">
                <SelectItem value="all">Todos os Gêneros</SelectItem>
                {genres.map((genre) => (
                  <SelectItem key={genre} value={genre}>
                    {genre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Clear Filters */}
            {(filters.search || filters.category || filters.genre) && (
              <Button 
                variant="outline" 
                onClick={clearFilters}
                className="border-wave-purple text-wave-purple hover:bg-wave-purple hover:text-white"
              >
                <Filter className="w-4 h-4 mr-2" />
                Limpar
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-16 bg-wave-dark">
        <div className="container mx-auto px-4">
          {/* Results Count */}
          {!isLoading && (
            <div className="mb-8">
              <p className="text-gray-400">
                {products.length === 0 
                  ? "Nenhum resultado encontrado" 
                  : `${products.length} produto${products.length !== 1 ? 's' : ''} encontrado${products.length !== 1 ? 's' : ''}`
                }
                {filters.search && ` para "${filters.search}"`}
              </p>
            </div>
          )}

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 12 }).map((_, i) => (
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
          ) : products.length === 0 ? (
            <div className="text-center py-16">
              <Music className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">Nenhum produto encontrado</p>
              <p className="text-gray-500 text-sm mt-2">
                {filters.search || filters.category || filters.genre 
                  ? "Tente ajustar seus filtros de busca"
                  : "Produtos serão adicionados em breve"
                }
              </p>
              {(filters.search || filters.category || filters.genre) && (
                <Button 
                  variant="outline" 
                  onClick={clearFilters}
                  className="mt-4 border-wave-purple text-wave-purple hover:bg-wave-purple hover:text-white"
                >
                  Limpar Filtros
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {products.map((product: ProductWithFavorites) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onPlayPreview={handlePlayPreview}
                    isPlaying={audioPlayer.currentTrack?.id === product.id && audioPlayer.isPlaying}
                  />
                ))}
              </div>

              {/* Load More */}
              {products.length === filters.limit && (
                <div className="text-center mt-12">
                  <Button
                    onClick={() => setFilters(prev => ({ ...prev, limit: prev.limit + 20 }))}
                    className="bg-wave-purple hover:bg-purple-600"
                  >
                    Carregar Mais Produtos
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </Layout>
  );
}
