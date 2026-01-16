"use client";

import { useState, useEffect } from "react";
import type { Product } from "@repo/types"; 
import { ShoppingCart } from "lucide-react";

interface ProductCardProps {
  product: Product & { id: number }; // On ajoute l'ID car il vient de la DB
  socketData: any; // Les données qui arrivent du WebSocket
}

export function ProductCard({ product, socketData }: ProductCardProps) {
  const [stock, setStock] = useState(product.stock);
  const [flash, setFlash] = useState(false);

  // Écouter le WebSocket : Si le message concerne CE produit, on met à jour
  useEffect(() => {
    if (socketData && 
        socketData.type === 'STOCK_UPDATE' && 
        socketData.productId === product.id) {
      
      setStock(socketData.newStock);
      
      // Petit effet visuel pour montrer que ça bouge
      setFlash(true);
      setTimeout(() => setFlash(false), 300);
    }
  }, [socketData, product.id]);

  // Fonction d'achat
  const buy = async () => {
    await fetch(`http://localhost:8080/products/${product.id}/stock`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity: -1 })
    });
  };

  return (
    <div className={`border p-6 rounded-xl shadow-sm transition-all duration-300 ${flash ? 'bg-green-100 ring-2 ring-green-500' : 'bg-white'}`}>
      <div className="flex justify-between items-start">
        <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded font-bold uppercase">
          {product.category}
        </span>
        <div className="text-right">
          <p className="font-bold text-xl text-blue-600">{(product.price / 100).toFixed(2)} €</p>
        </div>
      </div>

      <h3 className="mt-4 text-lg font-bold text-gray-800">{product.name}</h3>
      
      {/* Affichage des specs techniques (JSONB) */}
      <div className="mt-2 text-sm text-gray-500 space-y-1">
        {product.specs && Object.entries(product.specs).slice(0, 3).map(([key, val]) => (
          <div key={key} className="flex justify-between">
            <span className="capitalize">{key}:</span>
            <span className="font-medium text-gray-700">{String(val)}</span>
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between border-t pt-4">
        <div className={`font-medium ${stock > 0 ? 'text-green-600' : 'text-red-500'}`}>
           {stock > 0 ? `Stock: ${stock}` : 'Épuisé'}
        </div>
        <button 
          onClick={buy}
          disabled={stock <= 0}
          className="bg-black hover:bg-gray-800 text-white p-2 rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <ShoppingCart size={20} />
        </button>
      </div>
    </div>
  );
}