import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import Layout from '@/components/Layout';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { User, Crown, Download, Heart, Calendar, Mail } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import ProductCard from '@/components/ProductCard';
import { useAudioPlayer } from '@/hooks/useAudioPlayer';
import { ProductWithFavorites, ProductWithCategory } from '@shared/schema';

export default function Profile() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const audioPlayer = useAudioPlayer();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "Faça login para acessar seu perfil. Redirecionando...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: favorites = [], isLoading: favoritesLoading } = useQuery({
    queryKey: ['/api/favorites'],
    enabled: isAuthenticated,
  });

  const { data: downloads = [], isLoading: downloadsLoading } = useQuery({
    queryKey: ['/api/downloads'],
    enabled: isAuthenticated,
  });

  const handlePlayPreview = (product: ProductWithFavorites) => {
    audioPlayer.playTrack(product);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-wave-dark flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-wave-purple"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-400 mb-4">Carregando perfil...</h1>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Profile Header */}
      <section className="py-12 bg-gradient-to-br from-wave-gray to-wave-medium">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <Avatar className="w-24 h-24">
              <AvatarImage src={user.profileImageUrl || undefined} alt={user.firstName || 'User'} />
              <AvatarFallback className="bg-wave-purple text-white text-2xl">
                {user.firstName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold">
                  {user.firstName && user.lastName 
                    ? `${user.firstName} ${user.lastName}` 
                    : user.email
                  }
                </h1>
                {user.isAdmin && (
                  <Badge className="bg-wave-orange text-wave-dark font-bold">
                    <Crown className="w-3 h-3 mr-1" />
                    Admin
                  </Badge>
                )}
                <Badge className={user.subscription === 'premium' ? 'bg-wave-purple text-white' : 'bg-wave-cyan text-wave-dark'}>
                  {user.subscription === 'premium' ? 'Premium' : 'Gratuito'}
                </Badge>
              </div>
              
              <div className="flex items-center gap-4 text-gray-400 text-sm">
                <div className="flex items-center gap-1">
                  <Mail className="w-4 h-4" />
                  {user.email}
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  Membro desde {new Date(user.createdAt).toLocaleDateString('pt-BR')}
                </div>
              </div>

              <div className="flex gap-6 mt-4 text-sm">
                <div className="text-center">
                  <div className="text-2xl font-bold text-wave-purple">{downloads.length}</div>
                  <div className="text-gray-400">Downloads</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-wave-orange">{favorites.length}</div>
                  <div className="text-gray-400">Favoritos</div>
                </div>
              </div>
            </div>

            {user.subscription !== 'premium' && (
              <div className="md:text-right">
                <Button asChild className="bg-gradient-to-r from-wave-purple to-wave-cyan hover:shadow-lg">
                  <a href="#upgrade">Upgrade para Premium</a>
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Profile Content */}
      <section className="py-12 bg-wave-dark">
        <div className="container mx-auto px-4">
          <Tabs defaultValue="account" className="w-full">
            <TabsList className="grid w-full grid-cols-4 bg-wave-gray border-wave-light">
              <TabsTrigger value="account" className="data-[state=active]:bg-wave-purple data-[state=active]:text-white">
                <User className="w-4 h-4 mr-2" />
                Conta
              </TabsTrigger>
              <TabsTrigger value="favorites" className="data-[state=active]:bg-wave-purple data-[state=active]:text-white">
                <Heart className="w-4 h-4 mr-2" />
                Favoritos
              </TabsTrigger>
              <TabsTrigger value="downloads" className="data-[state=active]:bg-wave-purple data-[state=active]:text-white">
                <Download className="w-4 h-4 mr-2" />
                Downloads
              </TabsTrigger>
              <TabsTrigger value="subscription" className="data-[state=active]:bg-wave-purple data-[state=active]:text-white">
                <Crown className="w-4 h-4 mr-2" />
                Plano
              </TabsTrigger>
            </TabsList>

            {/* Account Tab */}
            <TabsContent value="account" className="mt-8">
              <Card className="bg-wave-gray border-wave-light">
                <CardHeader>
                  <CardTitle className="text-white">Informações da Conta</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Nome Completo
                    </label>
                    <div className="text-white bg-wave-medium border border-wave-light rounded-lg px-3 py-2">
                      {user.firstName && user.lastName 
                        ? `${user.firstName} ${user.lastName}` 
                        : 'Não informado'
                      }
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Email
                    </label>
                    <div className="text-white bg-wave-medium border border-wave-light rounded-lg px-3 py-2">
                      {user.email}
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Tipo de Conta
                    </label>
                    <div className="flex gap-2">
                      <Badge className={user.subscription === 'premium' ? 'bg-wave-purple text-white' : 'bg-wave-cyan text-wave-dark'}>
                        {user.subscription === 'premium' ? 'Premium' : 'Gratuito'}
                      </Badge>
                      {user.isAdmin && (
                        <Badge className="bg-wave-orange text-wave-dark">
                          Administrador
                        </Badge>
                      )}
                    </div>
                  </div>

                  <Separator className="bg-wave-light" />
                  
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-medium text-white">Gerenciar Conta</h4>
                      <p className="text-sm text-gray-400">
                        Para alterar informações pessoais ou configurações de segurança
                      </p>
                    </div>
                    <Button variant="outline" className="border-wave-purple text-wave-purple hover:bg-wave-purple hover:text-white">
                      Configurações
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Favorites Tab */}
            <TabsContent value="favorites" className="mt-8">
              <Card className="bg-wave-gray border-wave-light">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Heart className="w-5 h-5 text-wave-orange" />
                    Meus Favoritos ({favorites.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {favoritesLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="bg-wave-medium rounded-xl overflow-hidden">
                          <Skeleton className="w-full h-48 bg-wave-light" />
                          <div className="p-4 space-y-2">
                            <Skeleton className="h-4 w-3/4 bg-wave-light" />
                            <Skeleton className="h-3 w-full bg-wave-light" />
                            <Skeleton className="h-6 w-20 bg-wave-light" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : favorites.length === 0 ? (
                    <div className="text-center py-12">
                      <Heart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-300 mb-2">
                        Nenhum favorito ainda
                      </h3>
                      <p className="text-gray-400 mb-6">
                        Comece a favoritar produtos que você gosta para vê-los aqui
                      </p>
                      <Button asChild className="bg-wave-purple hover:bg-purple-600">
                        <a href="/browse">Explorar Produtos</a>
                      </Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {favorites.map((product: ProductWithCategory) => (
                        <ProductCard
                          key={product.id}
                          product={{ ...product, isFavorited: true }}
                          onPlayPreview={handlePlayPreview}
                          isPlaying={audioPlayer.currentTrack?.id === product.id && audioPlayer.isPlaying}
                        />
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Downloads Tab */}
            <TabsContent value="downloads" className="mt-8">
              <Card className="bg-wave-gray border-wave-light">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Download className="w-5 h-5 text-wave-cyan" />
                    Histórico de Downloads ({downloads.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {downloadsLoading ? (
                    <div className="space-y-4">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="flex items-center gap-4 p-4 bg-wave-medium rounded-lg">
                          <Skeleton className="w-16 h-16 bg-wave-light" />
                          <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-3/4 bg-wave-light" />
                            <Skeleton className="h-3 w-1/2 bg-wave-light" />
                          </div>
                          <Skeleton className="h-8 w-20 bg-wave-light" />
                        </div>
                      ))}
                    </div>
                  ) : downloads.length === 0 ? (
                    <div className="text-center py-12">
                      <Download className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-300 mb-2">
                        Nenhum download ainda
                      </h3>
                      <p className="text-gray-400 mb-6">
                        Seus downloads aparecerão aqui para fácil acesso
                      </p>
                      <Button asChild className="bg-wave-cyan hover:bg-cyan-600 text-wave-dark">
                        <a href="/browse">Começar a Baixar</a>
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {downloads.map((download: any) => (
                        <div key={download.id} className="flex items-center gap-4 p-4 bg-wave-medium rounded-lg hover:bg-wave-light transition-colors">
                          <div className="w-16 h-16 bg-wave-dark rounded-lg flex items-center justify-center">
                            {download.product.imageUrl ? (
                              <img 
                                src={download.product.imageUrl} 
                                alt={download.product.name}
                                className="w-full h-full object-cover rounded-lg"
                              />
                            ) : (
                              <Download className="w-6 h-6 text-wave-purple" />
                            )}
                          </div>
                          
                          <div className="flex-1">
                            <h4 className="font-medium text-white">{download.product.name}</h4>
                            <p className="text-sm text-gray-400">
                              Baixado em {new Date(download.downloadedAt).toLocaleDateString('pt-BR')}
                            </p>
                            {download.product.genre && (
                              <Badge variant="secondary" className="mt-1 text-xs">
                                {download.product.genre}
                              </Badge>
                            )}
                          </div>
                          
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="border-wave-cyan text-wave-cyan hover:bg-wave-cyan hover:text-wave-dark"
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Baixar Novamente
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Subscription Tab */}
            <TabsContent value="subscription" className="mt-8">
              <Card className="bg-wave-gray border-wave-light">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Crown className="w-5 h-5 text-wave-orange" />
                    Plano Atual
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {user.subscription === 'premium' ? (
                    <div className="space-y-6">
                      <div className="p-6 bg-gradient-to-br from-wave-purple/20 to-wave-cyan/20 border-2 border-wave-purple rounded-xl">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h3 className="text-xl font-bold text-white mb-2">Plano Premium</h3>
                            <p className="text-gray-300">Acesso completo a todos os recursos</p>
                          </div>
                          <Badge className="bg-wave-purple text-white font-bold">
                            ATIVO
                          </Badge>
                        </div>
                        
                        <div className="grid md:grid-cols-2 gap-4 mt-6">
                          <div className="space-y-2">
                            <h4 className="font-medium text-white">Benefícios Inclusos:</h4>
                            <ul className="space-y-1 text-sm text-gray-300">
                              <li>✓ Downloads ilimitados</li>
                              <li>✓ Biblioteca exclusiva</li>
                              <li>✓ Qualidade alta (WAV/FLAC)</li>
                              <li>✓ Novos packs semanais</li>
                              <li>✓ Acesso antecipado</li>
                            </ul>
                          </div>
                          
                          <div className="space-y-2">
                            <h4 className="font-medium text-white">Renovação:</h4>
                            <p className="text-sm text-gray-300">
                              {user.subscriptionExpiresAt 
                                ? `Renova em ${new Date(user.subscriptionExpiresAt).toLocaleDateString('pt-BR')}`
                                : 'Renovação automática ativa'
                              }
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-medium text-white">Gerenciar Assinatura</h4>
                          <p className="text-sm text-gray-400">
                            Atualize seu método de pagamento ou cancele sua assinatura
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" className="border-wave-purple text-wave-purple hover:bg-wave-purple hover:text-white">
                            Atualizar Pagamento
                          </Button>
                          <Button variant="outline" className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white">
                            Cancelar
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <div className="p-6 bg-wave-medium border border-wave-light rounded-xl">
                        <div className="text-center mb-6">
                          <h3 className="text-xl font-bold text-white mb-2">Plano Gratuito</h3>
                          <p className="text-gray-300">Acesso limitado aos recursos básicos</p>
                        </div>
                        
                        <div className="grid md:grid-cols-2 gap-6">
                          <div>
                            <h4 className="font-medium text-white mb-3">Incluído no seu plano:</h4>
                            <ul className="space-y-2 text-sm text-gray-300">
                              <li className="flex items-center gap-2">
                                <span className="text-wave-cyan">✓</span>
                                Acesso a samples gratuitos
                              </li>
                              <li className="flex items-center gap-2">
                                <span className="text-wave-cyan">✓</span>
                                Downloads limitados por mês
                              </li>
                              <li className="flex items-center gap-2">
                                <span className="text-wave-cyan">✓</span>
                                Qualidade padrão (MP3)
                              </li>
                            </ul>
                          </div>
                          
                          <div>
                            <h4 className="font-medium text-white mb-3">Upgrade para Premium:</h4>
                            <ul className="space-y-2 text-sm text-gray-400">
                              <li className="flex items-center gap-2">
                                <span className="text-gray-500">◦</span>
                                Downloads ilimitados
                              </li>
                              <li className="flex items-center gap-2">
                                <span className="text-gray-500">◦</span>
                                Biblioteca exclusiva
                              </li>
                              <li className="flex items-center gap-2">
                                <span className="text-gray-500">◦</span>
                                Qualidade alta (WAV/FLAC)
                              </li>
                              <li className="flex items-center gap-2">
                                <span className="text-gray-500">◦</span>
                                Novos packs semanais
                              </li>
                            </ul>
                          </div>
                        </div>
                      </div>

                      <div className="text-center" id="upgrade">
                        <div className="p-6 bg-gradient-to-br from-wave-purple/10 to-wave-cyan/10 border border-wave-purple rounded-xl">
                          <h4 className="text-2xl font-bold text-white mb-2">
                            Upgrade para Premium
                          </h4>
                          <p className="text-gray-300 mb-4">
                            Desbloqueie todo o potencial da Wave Nova
                          </p>
                          <div className="text-3xl font-bold mb-6">
                            <span className="bg-gradient-to-r from-wave-purple to-wave-cyan bg-clip-text text-transparent">
                              R$ 29,90
                            </span>
                            <span className="text-lg text-gray-400">/mês</span>
                          </div>
                          <Button className="bg-gradient-to-r from-wave-purple to-wave-cyan hover:shadow-lg text-lg px-8 py-3">
                            Assinar Premium
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </section>
    </Layout>
  );
}
