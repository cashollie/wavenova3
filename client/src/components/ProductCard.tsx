import { useState } from 'react';
import { Heart, ShoppingCart, Play, Pause, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { ProductWithFavorites } from '@shared/schema';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { isUnauthorizedError } from '@/lib/authUtils';

interface ProductCardProps {
  product: ProductWithFavorites;
  onPlayPreview: (product: ProductWithFavorites) => void;
  isPlaying?: boolean;
}

export default function ProductCard({ product, onPlayPreview, isPlaying = false }: ProductCardProps) {
  const [imageError, setImageError] = useState(false);
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const toggleFavoriteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest('POST', `/api/favorites/${product.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/favorites'] });
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      queryClient.invalidateQueries({ queryKey: ['/api/products/featured'] });
      toast({
        title: product.isFavorited ? "Removido dos favoritos" : "Adicionado aos favoritos",
        description: product.name,
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Faça login para favoritar produtos. Redirecionando...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Erro",
        description: "Falha ao atualizar favoritos",
        variant: "destructive",
      });
    },
  });

  const addToCartMutation = useMutation({
    mutationFn: async () => {
      await apiRequest('POST', `/api/cart/${product.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
      toast({
        title: "Adicionado ao carrinho",
        description: product.name,
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Faça login para adicionar ao carrinho. Redirecionando...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Erro",
        description: "Falha ao adicionar ao carrinho",
        variant: "destructive",
      });
    },
  });

  const handleFavoriteClick = () => {
    if (!isAuthenticated) {
      toast({
        title: "Login necessário",
        description: "Faça login para favoritar produtos. Redirecionando...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
    toggleFavoriteMutation.mutate();
  };

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      toast({
        title: "Login necessário",
        description: "Faça login para adicionar ao carrinho. Redirecionando...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
    
    if (product.isFree) {
      // For free products, directly "download"
      toast({
        title: "Download iniciado",
        description: product.name,
      });
    } else {
      addToCartMutation.mutate();
    }
  };

  const getStatusBadge = () => {
    if (product.isFree) {
      return <Badge className="bg-wave-cyan text-wave-dark font-bold">FREE</Badge>;
    }
    if (product.isPremiumOnly) {
      return <Badge className="bg-wave-purple text-white font-bold">PREMIUM</Badge>;
    }
    return <Badge className="bg-wave-orange text-wave-dark font-bold">TRENDING</Badge>;
  };

  const getPrice = () => {
    if (product.isFree) {
      return <span className="text-wave-cyan font-bold text-xl">GRÁTIS</span>;
    }
    return <span className="text-wave-orange font-bold text-xl">R$ {parseFloat(product.price).toFixed(2)}</span>;
  };

  return (
    <div className="bg-wave-gray rounded-xl overflow-hidden border border-wave-light hover:border-wave-purple/50 transition-all duration-300 hover:shadow-2xl hover:shadow-wave-purple/10 group">
      {/* Product Image */}
      <div className="relative">
        {imageError ? (
          <div className="w-full h-48 bg-wave-medium flex items-center justify-center">
            <div className="text-center text-gray-400">
              <Music className="w-12 h-12 mx-auto mb-2" />
              <p className="text-sm">Preview não disponível</p>
            </div>
          </div>
        ) : (
          <img 
            src={product.imageUrl || 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400'} 
            alt={product.name}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
            onError={() => setImageError(true)}
            loading="lazy"
          />
        )}
        
        <div className="absolute top-3 right-3">
          {getStatusBadge()}
        </div>
        
        {product.bpm && (
          <div className="absolute bottom-3 left-3">
            <Badge variant="secondary" className="bg-black bg-opacity-60 text-white">
              {product.bpm} BPM
            </Badge>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-5">
        <h4 className="font-semibold text-lg mb-2 line-clamp-1">{product.name}</h4>
        <p className="text-gray-400 text-sm mb-3 line-clamp-2">
          {product.shortDescription || product.description}
        </p>
        
        <div className="flex items-center justify-between mb-4">
          {getPrice()}
          <div className="flex items-center space-x-2">
            <Star className="w-4 h-4 text-yellow-400 fill-current" />
            <span className="text-sm">{parseFloat(product.rating || '0').toFixed(1)}</span>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <Button 
            variant="default"
            size="sm"
            onClick={() => onPlayPreview(product)}
            className="flex items-center space-x-2 bg-wave-purple hover:bg-purple-600"
            disabled={!product.audioPreviewUrl}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>Preview</span>
          </Button>
          
          <div className="flex space-x-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleFavoriteClick}
              disabled={toggleFavoriteMutation.isPending}
              className={cn(
                "transition-colors",
                product.isFavorited 
                  ? "text-wave-orange hover:text-orange-400" 
                  : "text-gray-400 hover:text-wave-orange"
              )}
            >
              <Heart className={cn("w-4 h-4", product.isFavorited && "fill-current")} />
            </Button>
            
            <Button
              variant="ghost"
              size="icon"
              onClick={handleAddToCart}
              disabled={addToCartMutation.isPending}
              className="text-gray-400 hover:text-wave-cyan transition-colors"
            >
              {product.isFree ? (
                <Download className="w-4 h-4" />
              ) : (
                <ShoppingCart className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
