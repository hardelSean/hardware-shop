"use client";

import { useState, useEffect } from "react";
import type { Product } from "@repo/types";
import { Save, Trash2, Plus, Minus } from "lucide-react";

interface AdminCardProps {
  product: Product & { id: number };
  socketData: any;
}

export function AdminProductCard({ product, socketData }: AdminCardProps) {
  const [stock, setStock] = useState(product.stock);
  const [isUpdating, setIsUpdating] = useState(false);

  // Synchro temps réel (si un client achète, le stock admin baisse aussi)
  useEffect(() => {
    if (socketData && 
        socketData.type === 'STOCK_UPDATE' && 
        socketData.productId === product.id) {
      setStock(socketData.newStock);
    }
  }, [socketData, product.id]);

  // Fonction pour mettre à jour le stock (Absolu ou Relatif)
  const updateStock = async (newStockValue: number) => {
    if (newStockValue < 0) return;
    setIsUpdating(true);
    
    // On calcule la différence pour l'API (qui attend une quantité relative +1 / -1)
    // OU BIEN on modifie l'API pour accepter un "set". 
    // Pour l'instant, faisons simple : on triche en envoyant la différence.
    const diff = newStockValue - stock;
    
    if (diff === 0) { setIsUpdating(false); return; }

    try {
      await fetch(`http://127.0.0.1:8080/products/${product.id}/stock`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: diff })
      });
      // L'update visuel se fera via le retour WebSocket pour être sûr
    } catch (e) {
      console.error(e);
      alert("Erreur update");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-start mb-2">
          <span className="font-bold text-gray-700">{product.name}</span>
          <span className="text-xs bg-gray-100 px-2 py-1 rounded">{product.category}</span>
        </div>
        <div className="text-xs text-gray-400 mb-4 truncate">{product.slug}</div>
      </div>

      <div className="bg-gray-50 p-3 rounded-lg flex items-center justify-between">
        <span className="text-sm font-medium text-gray-500">Stock :</span>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={() => updateStock(stock - 1)}
            disabled={isUpdating || stock <= 0}
            className="p-1 bg-red-100 text-red-600 rounded hover:bg-red-200 disabled:opacity-50"
          >
            <Minus size={16} />
          </button>
          
          <span className="font-bold w-8 text-center">{stock}</span>
          
          <button 
             onClick={() => updateStock(stock + 1)}
             disabled={isUpdating}
             className="p-1 bg-green-100 text-green-600 rounded hover:bg-green-200 disabled:opacity-50"
          >
            <Plus size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}