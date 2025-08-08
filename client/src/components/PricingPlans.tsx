import { Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function PricingPlans() {
  return (
    <section className="py-16 bg-wave-gray">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h3 className="text-4xl font-bold mb-4">Escolha Seu Plano</h3>
          <p className="text-gray-400 text-lg">Acesse milhares de samples e presets exclusivos</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Free Plan */}
          <Card className="bg-wave-medium border-wave-light text-center">
            <CardHeader className="pb-8">
              <CardTitle className="text-2xl font-bold mb-4">Plano Gratuito</CardTitle>
              <div className="text-4xl font-bold mb-6">
                <span className="text-wave-cyan">R$ 0</span>
                <span className="text-lg text-gray-400">/mês</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <ul className="space-y-3 text-left mb-8">
                <li className="flex items-center">
                  <Check className="text-wave-cyan mr-3 w-5 h-5" />
                  <span>Acesso a samples gratuitos</span>
                </li>
                <li className="flex items-center">
                  <Check className="text-wave-cyan mr-3 w-5 h-5" />
                  <span>Downloads limitados por mês</span>
                </li>
                <li className="flex items-center">
                  <Check className="text-wave-cyan mr-3 w-5 h-5" />
                  <span>Qualidade padrão (MP3)</span>
                </li>
                <li className="flex items-center">
                  <X className="text-gray-500 mr-3 w-5 h-5" />
                  <span className="text-gray-500">Biblioteca exclusiva</span>
                </li>
              </ul>
              <Button 
                variant="outline" 
                className="w-full border-2 border-wave-cyan text-wave-cyan hover:bg-wave-cyan hover:text-wave-dark py-3 font-semibold"
                asChild
              >
                <a href="/api/login">Começar Grátis</a>
              </Button>
            </CardContent>
          </Card>

          {/* Premium Plan */}
          <Card className="bg-gradient-to-br from-wave-purple/20 to-wave-cyan/20 border-2 border-wave-purple text-center relative">
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
              <span className="bg-gradient-to-r from-wave-purple to-wave-cyan px-4 py-2 rounded-full text-sm font-bold">
                MAIS POPULAR
              </span>
            </div>
            <CardHeader className="pb-8">
              <CardTitle className="text-2xl font-bold mb-4">Plano Premium</CardTitle>
              <div className="text-4xl font-bold mb-6">
                <span className="bg-gradient-to-r from-wave-purple to-wave-cyan bg-clip-text text-transparent">
                  R$ 29,90
                </span>
                <span className="text-lg text-gray-400">/mês</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <ul className="space-y-3 text-left mb-8">
                <li className="flex items-center">
                  <Check className="text-wave-purple mr-3 w-5 h-5" />
                  <span>Downloads ilimitados</span>
                </li>
                <li className="flex items-center">
                  <Check className="text-wave-purple mr-3 w-5 h-5" />
                  <span>Biblioteca exclusiva de assinantes</span>
                </li>
                <li className="flex items-center">
                  <Check className="text-wave-purple mr-3 w-5 h-5" />
                  <span>Qualidade alta (WAV/FLAC)</span>
                </li>
                <li className="flex items-center">
                  <Check className="text-wave-purple mr-3 w-5 h-5" />
                  <span>Novos packs semanais</span>
                </li>
                <li className="flex items-center">
                  <Check className="text-wave-purple mr-3 w-5 h-5" />
                  <span>Acesso antecipado</span>
                </li>
              </ul>
              <Button 
                className="w-full bg-gradient-to-r from-wave-purple to-wave-cyan hover:shadow-2xl hover:shadow-wave-purple/25 py-3 font-semibold transition-all duration-300 transform hover:scale-105"
                asChild
              >
                <a href="/api/login">Assinar Premium</a>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
