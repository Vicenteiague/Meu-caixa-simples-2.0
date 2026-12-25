import React, { useState } from 'react';
import { Store, Target } from 'lucide-react';
import { Button, Card, Input } from '../ui/primitives';

export function OnboardingModal({
  open,
  initialGoal,
  onSave,
  onSkip,
}: {
  open: boolean;
  initialGoal?: number;
  onSave: (data: { businessName: string; monthlyGoal: number }) => void;
  onSkip: () => void;
}) {
  const [name, setName] = useState('');
  const [goal, setGoal] = useState(
    initialGoal && initialGoal > 0 ? String(initialGoal) : ''
  );

  if (!open) return null;

  const handleGoalChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    setGoal(digits);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = name.trim() || 'Meu Caixa Simples';
    const parsedGoal = goal ? parseInt(goal, 10) : 0;
    onSave({ businessName: cleanedName, monthlyGoal: parsedGoal });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/60 backdrop-blur-sm p-4 animate-scale-in">
      <Card className="w-full max-w-md overflow-hidden shadow-float border-border">
        <div className="gradient-primary p-5 text-primary-foreground">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-foreground/80 mb-1">
            Bem-vindo ao Meu Caixa Simples
          </p>
          <h2 className="text-xl font-bold leading-snug">
            Vamos configurar seu caixa em poucos segundos
          </h2>
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-4">
          <div>
            <label className="flex items-center gap-1.5 text-sm font-semibold text-foreground mb-2">
              <Store className="w-4 h-4 text-primary" />
              Nome do seu negócio
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Doces da Maria"
              className="h-12"
              autoFocus
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-sm font-semibold text-foreground mb-2">
              <Target className="w-4 h-4 text-primary" />
              Meta do mês (opcional)
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base font-bold text-muted-foreground">
                R$
              </span>
              <Input
                type="text"
                inputMode="numeric"
                value={goal}
                onChange={(e) => handleGoalChange(e.target.value)}
                placeholder="5000"
                className="h-12 pl-12 text-lg font-semibold"
              />
            </div>
            <p className="text-xs text-muted-foreground mt-1.5">
              Você pode mudar isso quando quiser em Ajustes.
            </p>
          </div>

          <div className="space-y-2 pt-2">
            <Button type="submit" size="lg" className="w-full h-12 font-bold">
              Salvar e começar
            </Button>
            <button
              type="button"
              onClick={onSkip}
              className="w-full py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              Pular por enquanto
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
}
