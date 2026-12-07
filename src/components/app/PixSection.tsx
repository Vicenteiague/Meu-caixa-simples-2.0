import React, { useState } from 'react';
import { ArrowDownCircle, ArrowUpCircle, Check, Plus, QrCode, X } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { Transaction, TransactionType } from '../../types/finance';
import { Button, Card, CardContent, Input } from '../ui/primitives';

function PixModal({
  isOpen,
  type,
  onClose,
  onSubmit,
}: {
  isOpen: boolean;
  type: TransactionType;
  onClose: () => void;
  onSubmit: (tx: Omit<Transaction, 'id' | 'createdAt' | 'synced'>) => void;
}) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const isIncome = type === 'income';

  if (!isOpen) return null;

  const handleAmountChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (digits === '') {
      setAmount('');
      return;
    }
    setAmount((parseInt(digits, 10) / 100).toFixed(2));
  };

  const handleSubmit = () => {
    if (!amount || parseFloat(amount) <= 0) return;
    onSubmit({
      type,
      amount: parseFloat(amount),
      category: 'pix',
      paymentMethod: 'pix',
      description: description || undefined,
      date: new Date().toISOString(),
    });
    setAmount('');
    setDescription('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 backdrop-blur-sm animate-scale-in">
      <Card className="w-full max-w-lg rounded-b-none rounded-t-3xl animate-slide-up">
        <div className="p-4 rounded-t-3xl flex items-center justify-between bg-gradient-to-r from-blue-500 to-blue-600">
          <div className="flex items-center gap-2">
            <QrCode className="w-6 h-6 text-white" />
            <h2 className="text-xl font-bold text-white">
              {isIncome ? 'Pix Recebido' : 'Pix Enviado'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-6 h-6 text-white" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-muted-foreground mb-2">
              Valor do Pix
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-muted-foreground">
                R$
              </span>
              <Input
                type="text"
                inputMode="numeric"
                value={amount}
                onChange={(e) => handleAmountChange(e.target.value)}
                placeholder="0,00"
                className="h-16 pl-14 text-3xl font-bold text-center"
              />
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 p-3 rounded-xl bg-blue-500/10 border border-blue-500/30">
            <QrCode className="w-5 h-5 text-blue-500" />
            <span className="font-semibold text-blue-600">Transação Pix</span>
          </div>

          <div>
            <label className="block text-sm font-semibold text-muted-foreground mb-2">
              Observação (opcional)
            </label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={isIncome ? 'Ex: Pix do cliente João' : 'Ex: Pagamento fornecedor'}
              className="h-12"
            />
          </div>

          <Button
            onClick={handleSubmit}
            size="xl"
            className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
            disabled={!amount || parseFloat(amount) <= 0}
          >
            <Check className="w-6 h-6" />
            <span>Registrar {isIncome ? 'Pix Recebido' : 'Pix Enviado'}</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}

export function PixTab({
  onAddPixTransaction,
}: {
  onAddPixTransaction: (tx: Omit<Transaction, 'id' | 'createdAt' | 'synced'>) => void;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [pixType, setPixType] = useState<TransactionType>('income');

  const openModal = (type: TransactionType) => {
    setPixType(type);
    setModalOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-2xl bg-blue-500/10">
          <QrCode className="w-8 h-8 text-blue-500" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-foreground">Pix</h2>
          <p className="text-sm text-muted-foreground">Registre entradas e saídas via Pix</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card
          className={cn(
            'cursor-pointer transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]',
            'border-2 border-dashed border-blue-500/30 hover:border-blue-500/60',
            'bg-gradient-to-br from-blue-500/5 to-blue-600/10'
          )}
          onClick={() => openModal('income')}
        >
          <CardContent className="p-6 flex flex-col items-center justify-center gap-3">
            <div className="p-4 rounded-full bg-blue-500/20">
              <ArrowDownCircle className="w-10 h-10 text-blue-500" />
            </div>
            <div className="text-center">
              <h3 className="font-bold text-lg text-foreground">Pix Recebido</h3>
              <p className="text-sm text-muted-foreground">Registrar entrada</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="mt-2 border-blue-500/50 text-blue-600 hover:bg-blue-500/10"
            >
              <Plus className="w-4 h-4 mr-1" />
              Adicionar
            </Button>
          </CardContent>
        </Card>

        <Card
          className={cn(
            'cursor-pointer transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]',
            'border-2 border-dashed border-blue-400/30 hover:border-blue-400/60',
            'bg-gradient-to-br from-blue-400/5 to-blue-500/10'
          )}
          onClick={() => openModal('expense')}
        >
          <CardContent className="p-6 flex flex-col items-center justify-center gap-3">
            <div className="p-4 rounded-full bg-blue-400/20">
              <ArrowUpCircle className="w-10 h-10 text-blue-400" />
            </div>
            <div className="text-center">
              <h3 className="font-bold text-lg text-foreground">Pix Enviado</h3>
              <p className="text-sm text-muted-foreground">Registrar saída</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="mt-2 border-blue-400/50 text-blue-500 hover:bg-blue-400/10"
            >
              <Plus className="w-4 h-4 mr-1" />
              Adicionar
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-blue-500/5 border-blue-500/20">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <QrCode className="w-5 h-5 text-blue-500 mt-0.5" />
            <div>
              <p className="text-sm text-muted-foreground">
                As transações Pix são registradas junto com seus outros movimentos. Você pode
                visualizá-las no <strong>Histórico</strong> e nos <strong>Relatórios</strong>.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <PixModal
        isOpen={modalOpen}
        type={pixType}
        onClose={() => setModalOpen(false)}
        onSubmit={(tx) => {
          onAddPixTransaction(tx);
          setModalOpen(false);
        }}
      />
    </div>
  );
}
