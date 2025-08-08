import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import Layout from '@/components/Layout';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Upload, 
  Package, 
  Users, 
  TrendingUp,
  Music,
  Settings,
  AlertTriangle
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { insertProductSchema, insertCategorySchema } from '@shared/schema';
import { isUnauthorizedError } from '@/lib/authUtils';

const productFormSchema = insertProductSchema.extend({
  tags: z.string().optional(),
});

const categoryFormSchema = insertCategorySchema;

type ProductFormData = z.infer<typeof productFormSchema>;
type CategoryFormData = z.infer<typeof categoryFormSchema>;

export default function Admin() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  // Redirect if not authenticated or not admin
  useEffect(() => {
    if (!isLoading && (!isAuthenticated || !user?.isAdmin)) {
      toast({
        title: "Acesso Negado",
        description: "Você precisa ser um administrador para acessar esta página. Redirecionando...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, user, toast]);

  // Queries
  const { data: products = [], isLoading: productsLoading } = useQuery({
    queryKey: ['/api/products', '', '', '', 100, 0],
    enabled: isAuthenticated && user?.isAdmin,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['/api/categories'],
    enabled: isAuthenticated && user?.isAdmin,
  });

  // Product form
  const productForm = useForm<ProductFormData>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: '',
      description: '',
      shortDescription: '',
      price: '0',
      isFree: false,
      isPremiumOnly: false,
      categoryId: '',
      imageUrl: '',
      audioPreviewUrl: '',
      downloadUrl: '',
      fileType: '',
      bpm: undefined,
      key: '',
      genre: '',
      tags: '',
      sampleCount: undefined,
    },
  });

  // Category form
  const categoryForm = useForm<CategoryFormData>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: '',
      slug: '',
      description: '',
    },
  });

  // Mutations
  const createProductMutation = useMutation({
    mutationFn: async (data: ProductFormData) => {
      const payload = {
        ...data,
        tags: data.tags ? JSON.stringify(data.tags.split(',').map(t => t.trim())) : undefined,
      };
      await apiRequest('POST', '/api/products', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      productForm.reset();
      toast({
        title: "Produto criado",
        description: "Produto adicionado com sucesso!",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Sessão expirada. Redirecionando...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Erro",
        description: "Falha ao criar produto",
        variant: "destructive",
      });
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<ProductFormData> }) => {
      const payload = {
        ...data,
        tags: data.tags ? JSON.stringify(data.tags.split(',').map(t => t.trim())) : undefined,
      };
      await apiRequest('PUT', `/api/products/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      setSelectedProduct(null);
      productForm.reset();
      toast({
        title: "Produto atualizado",
        description: "Produto atualizado com sucesso!",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Sessão expirada. Redirecionando...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Erro",
        description: "Falha ao atualizar produto",
        variant: "destructive",
      });
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest('DELETE', `/api/products/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      toast({
        title: "Produto excluído",
        description: "Produto excluído com sucesso!",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Sessão expirada. Redirecionando...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Erro",
        description: "Falha ao excluir produto",
        variant: "destructive",
      });
    },
  });

  const createCategoryMutation = useMutation({
    mutationFn: async (data: CategoryFormData) => {
      await apiRequest('POST', '/api/categories', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/categories'] });
      categoryForm.reset();
      toast({
        title: "Categoria criada",
        description: "Categoria adicionada com sucesso!",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Sessão expirada. Redirecionando...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Erro",
        description: "Falha ao criar categoria",
        variant: "destructive",
      });
    },
  });

  const onProductSubmit = (data: ProductFormData) => {
    if (selectedProduct) {
      updateProductMutation.mutate({ id: selectedProduct.id, data });
    } else {
      createProductMutation.mutate(data);
    }
  };

  const onCategorySubmit = (data: CategoryFormData) => {
    createCategoryMutation.mutate(data);
  };

  const handleEditProduct = (product: any) => {
    setSelectedProduct(product);
    productForm.reset({
      ...product,
      tags: product.tags ? JSON.parse(product.tags).join(', ') : '',
    });
  };

  const handleCancelEdit = () => {
    setSelectedProduct(null);
    productForm.reset();
  };

  if (!isAuthenticated || !user?.isAdmin) {
    return (
      <div className="min-h-screen bg-wave-dark flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="w-16 h-16 text-wave-orange mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">Acesso Restrito</h1>
          <p className="text-gray-400">Esta página é restrita a administradores.</p>
        </div>
      </div>
    );
  }

  return (
    <Layout>
      {/* Admin Header */}
      <section className="py-8 bg-gradient-to-br from-wave-gray to-wave-medium">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2">
                <span className="bg-gradient-to-r from-wave-purple to-wave-orange bg-clip-text text-transparent">
                  Painel Administrativo
                </span>
              </h1>
              <p className="text-gray-400 text-lg">
                Gerencie produtos, categorias e configurações da plataforma
              </p>
            </div>
            <Badge className="bg-wave-orange text-wave-dark font-bold text-lg px-4 py-2">
              <Settings className="w-4 h-4 mr-2" />
              Admin
            </Badge>
          </div>
        </div>
      </section>

      {/* Admin Content */}
      <section className="py-12 bg-wave-dark">
        <div className="container mx-auto px-4">
          <Tabs defaultValue="products" className="w-full">
            <TabsList className="grid w-full grid-cols-4 bg-wave-gray border-wave-light">
              <TabsTrigger value="products" className="data-[state=active]:bg-wave-purple data-[state=active]:text-white">
                <Package className="w-4 h-4 mr-2" />
                Produtos
              </TabsTrigger>
              <TabsTrigger value="categories" className="data-[state=active]:bg-wave-purple data-[state=active]:text-white">
                <Music className="w-4 h-4 mr-2" />
                Categorias
              </TabsTrigger>
              <TabsTrigger value="users" className="data-[state=active]:bg-wave-purple data-[state=active]:text-white">
                <Users className="w-4 h-4 mr-2" />
                Usuários
              </TabsTrigger>
              <TabsTrigger value="analytics" className="data-[state=active]:bg-wave-purple data-[state=active]:text-white">
                <TrendingUp className="w-4 h-4 mr-2" />
                Analytics
              </TabsTrigger>
            </TabsList>

            {/* Products Tab */}
            <TabsContent value="products" className="mt-8">
              <div className="grid lg:grid-cols-2 gap-8">
                {/* Product Form */}
                <Card className="bg-wave-gray border-wave-light">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      {selectedProduct ? <Edit className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                      {selectedProduct ? 'Editar Produto' : 'Novo Produto'}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={productForm.handleSubmit(onProductSubmit)} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="name" className="text-gray-300">Nome do Produto</Label>
                          <Input
                            id="name"
                            {...productForm.register('name')}
                            className="bg-wave-medium border-wave-light text-white"
                            placeholder="Ex: Future Bass Essentials"
                          />
                          {productForm.formState.errors.name && (
                            <p className="text-red-400 text-sm mt-1">
                              {productForm.formState.errors.name.message}
                            </p>
                          )}
                        </div>

                        <div>
                          <Label htmlFor="price" className="text-gray-300">Preço (R$)</Label>
                          <Input
                            id="price"
                            type="number"
                            step="0.01"
                            {...productForm.register('price')}
                            className="bg-wave-medium border-wave-light text-white"
                            placeholder="29.90"
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="shortDescription" className="text-gray-300">Descrição Curta</Label>
                        <Input
                          id="shortDescription"
                          {...productForm.register('shortDescription')}
                          className="bg-wave-medium border-wave-light text-white"
                          placeholder="Breve descrição do produto"
                        />
                      </div>

                      <div>
                        <Label htmlFor="description" className="text-gray-300">Descrição Completa</Label>
                        <Textarea
                          id="description"
                          {...productForm.register('description')}
                          className="bg-wave-medium border-wave-light text-white"
                          placeholder="Descrição detalhada do produto"
                          rows={3}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="categoryId" className="text-gray-300">Categoria</Label>
                          <Select 
                            value={productForm.watch('categoryId')} 
                            onValueChange={(value) => productForm.setValue('categoryId', value)}
                          >
                            <SelectTrigger className="bg-wave-medium border-wave-light text-white">
                              <SelectValue placeholder="Selecione uma categoria" />
                            </SelectTrigger>
                            <SelectContent className="bg-wave-gray border-wave-light text-white">
                              {categories.map((category: any) => (
                                <SelectItem key={category.id} value={category.id}>
                                  {category.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label htmlFor="genre" className="text-gray-300">Gênero</Label>
                          <Input
                            id="genre"
                            {...productForm.register('genre')}
                            className="bg-wave-medium border-wave-light text-white"
                            placeholder="Ex: Hip Hop, Electronic"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <Label htmlFor="bpm" className="text-gray-300">BPM</Label>
                          <Input
                            id="bpm"
                            type="number"
                            {...productForm.register('bpm', { valueAsNumber: true })}
                            className="bg-wave-medium border-wave-light text-white"
                            placeholder="128"
                          />
                        </div>

                        <div>
                          <Label htmlFor="key" className="text-gray-300">Tom</Label>
                          <Input
                            id="key"
                            {...productForm.register('key')}
                            className="bg-wave-medium border-wave-light text-white"
                            placeholder="C Major"
                          />
                        </div>

                        <div>
                          <Label htmlFor="sampleCount" className="text-gray-300">Nº Samples</Label>
                          <Input
                            id="sampleCount"
                            type="number"
                            {...productForm.register('sampleCount', { valueAsNumber: true })}
                            className="bg-wave-medium border-wave-light text-white"
                            placeholder="25"
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="tags" className="text-gray-300">Tags (separadas por vírgula)</Label>
                        <Input
                          id="tags"
                          {...productForm.register('tags')}
                          className="bg-wave-medium border-wave-light text-white"
                          placeholder="future bass, synth, melodic"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="imageUrl" className="text-gray-300">URL da Imagem</Label>
                          <Input
                            id="imageUrl"
                            {...productForm.register('imageUrl')}
                            className="bg-wave-medium border-wave-light text-white"
                            placeholder="https://..."
                          />
                        </div>

                        <div>
                          <Label htmlFor="audioPreviewUrl" className="text-gray-300">URL do Preview</Label>
                          <Input
                            id="audioPreviewUrl"
                            {...productForm.register('audioPreviewUrl')}
                            className="bg-wave-medium border-wave-light text-white"
                            placeholder="https://..."
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="downloadUrl" className="text-gray-300">URL de Download</Label>
                        <Input
                          id="downloadUrl"
                          {...productForm.register('downloadUrl')}
                          className="bg-wave-medium border-wave-light text-white"
                          placeholder="https://..."
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-4">
                        <div className="flex items-center space-x-2">
                          <Switch
                            id="isFree"
                            checked={productForm.watch('isFree')}
                            onCheckedChange={(checked) => productForm.setValue('isFree', checked)}
                          />
                          <Label htmlFor="isFree" className="text-gray-300">Produto Gratuito</Label>
                        </div>

                        <div className="flex items-center space-x-2">
                          <Switch
                            id="isPremiumOnly"
                            checked={productForm.watch('isPremiumOnly')}
                            onCheckedChange={(checked) => productForm.setValue('isPremiumOnly', checked)}
                          />
                          <Label htmlFor="isPremiumOnly" className="text-gray-300">Apenas Premium</Label>
                        </div>

                        <div>
                          <Label htmlFor="fileType" className="text-gray-300">Tipo de Arquivo</Label>
                          <Input
                            id="fileType"
                            {...productForm.register('fileType')}
                            className="bg-wave-medium border-wave-light text-white"
                            placeholder="WAV, MIDI, PRESET"
                          />
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button 
                          type="submit" 
                          className="bg-wave-purple hover:bg-purple-600"
                          disabled={createProductMutation.isPending || updateProductMutation.isPending}
                        >
                          {selectedProduct ? 'Atualizar' : 'Criar'} Produto
                        </Button>
                        {selectedProduct && (
                          <Button 
                            type="button" 
                            variant="outline"
                            onClick={handleCancelEdit}
                            className="border-wave-light text-gray-300 hover:bg-wave-light"
                          >
                            Cancelar
                          </Button>
                        )}
                      </div>
                    </form>
                  </CardContent>
                </Card>

                {/* Products List */}
                <Card className="bg-wave-gray border-wave-light">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <Package className="w-5 h-5" />
                      Produtos ({products.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                      {products.map((product: any) => (
                        <div key={product.id} className="flex items-center justify-between p-4 bg-wave-medium rounded-lg">
                          <div className="flex-1">
                            <h4 className="font-medium text-white">{product.name}</h4>
                            <p className="text-sm text-gray-400">
                              {product.isFree ? 'Gratuito' : `R$ ${parseFloat(product.price).toFixed(2)}`}
                              {product.isPremiumOnly && ' • Premium'}
                            </p>
                            {product.genre && (
                              <Badge variant="secondary" className="mt-1 text-xs">
                                {product.genre}
                              </Badge>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => handleEditProduct(product)}
                              className="border-wave-cyan text-wave-cyan hover:bg-wave-cyan hover:text-wave-dark"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => deleteProductMutation.mutate(product.id)}
                              disabled={deleteProductMutation.isPending}
                              className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Categories Tab */}
            <TabsContent value="categories" className="mt-8">
              <div className="grid lg:grid-cols-2 gap-8">
                <Card className="bg-wave-gray border-wave-light">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <Plus className="w-5 h-5" />
                      Nova Categoria
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={categoryForm.handleSubmit(onCategorySubmit)} className="space-y-4">
                      <div>
                        <Label htmlFor="categoryName" className="text-gray-300">Nome da Categoria</Label>
                        <Input
                          id="categoryName"
                          {...categoryForm.register('name')}
                          className="bg-wave-medium border-wave-light text-white"
                          placeholder="Ex: Sample Packs"
                        />
                      </div>

                      <div>
                        <Label htmlFor="categorySlug" className="text-gray-300">Slug (URL)</Label>
                        <Input
                          id="categorySlug"
                          {...categoryForm.register('slug')}
                          className="bg-wave-medium border-wave-light text-white"
                          placeholder="sample-packs"
                        />
                      </div>

                      <div>
                        <Label htmlFor="categoryDescription" className="text-gray-300">Descrição</Label>
                        <Textarea
                          id="categoryDescription"
                          {...categoryForm.register('description')}
                          className="bg-wave-medium border-wave-light text-white"
                          placeholder="Descrição da categoria"
                          rows={3}
                        />
                      </div>

                      <Button 
                        type="submit" 
                        className="bg-wave-cyan hover:bg-cyan-600 text-wave-dark"
                        disabled={createCategoryMutation.isPending}
                      >
                        Criar Categoria
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                <Card className="bg-wave-gray border-wave-light">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <Music className="w-5 h-5" />
                      Categorias ({categories.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {categories.map((category: any) => (
                        <div key={category.id} className="p-4 bg-wave-medium rounded-lg">
                          <h4 className="font-medium text-white">{category.name}</h4>
                          <p className="text-sm text-gray-400">/{category.slug}</p>
                          {category.description && (
                            <p className="text-sm text-gray-400 mt-1">{category.description}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Users Tab */}
            <TabsContent value="users" className="mt-8">
              <Card className="bg-wave-gray border-wave-light">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Gerenciamento de Usuários
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12">
                    <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-400">
                      Gerenciamento de usuários será implementado em breve
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Analytics Tab */}
            <TabsContent value="analytics" className="mt-8">
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card className="bg-wave-gray border-wave-light">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-wave-purple flex items-center gap-2 text-lg">
                      <Package className="w-5 h-5" />
                      Produtos
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-white">{products.length}</div>
                    <p className="text-gray-400 text-sm">Total de produtos</p>
                  </CardContent>
                </Card>

                <Card className="bg-wave-gray border-wave-light">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-wave-cyan flex items-center gap-2 text-lg">
                      <Music className="w-5 h-5" />
                      Categorias
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-white">{categories.length}</div>
                    <p className="text-gray-400 text-sm">Categorias ativas</p>
                  </CardContent>
                </Card>

                <Card className="bg-wave-gray border-wave-light">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-wave-orange flex items-center gap-2 text-lg">
                      <TrendingUp className="w-5 h-5" />
                      Downloads
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-white">-</div>
                    <p className="text-gray-400 text-sm">Total de downloads</p>
                  </CardContent>
                </Card>

                <Card className="bg-wave-gray border-wave-light">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-green-400 flex items-center gap-2 text-lg">
                      <Users className="w-5 h-5" />
                      Usuários
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-white">-</div>
                    <p className="text-gray-400 text-sm">Usuários registrados</p>
                  </CardContent>
                </Card>
              </div>

              <Card className="bg-wave-gray border-wave-light">
                <CardHeader>
                  <CardTitle className="text-white">Analytics Detalhados</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12">
                    <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-400">
                      Dashboard de analytics será implementado em breve
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </section>
    </Layout>
  );
}
