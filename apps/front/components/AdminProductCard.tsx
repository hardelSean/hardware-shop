"use client";

import { useState, useEffect } from "react";
import type { Product } from "@repo/types";
import { Plus, Minus } from "lucide-react";

interface AdminCardProps {
  product: Product & { id: number };
  socketData: any;
}

export function AdminProductCard({ product, socketData }: AdminCardProps) {
  const [stock, setStock] = useState(product.stock);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (socketData &&
      socketData.type === 'STOCK_UPDATE' &&
      socketData.productId === product.id) {
      setStock(socketData.newStock);
    }
  }, [socketData, product.id]);

  const updateStock = async (newStockValue: number) => {
    if (newStockValue < 0) return;
    setIsUpdating(true);

    const diff = newStockValue - stock;
    if (diff === 0) { setIsUpdating(false); return; }

    try {
      await fetch(`http://localhost:8080/products/${product.id}/stock`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: diff })
      });
    } catch (e) {
      console.error(e);
      alert("Erreur update");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="bg-white border border-gray-300 rounded-lg p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-start mb-1">
          <h3 className="font-bold text-lg text-gray-900 line-clamp-1">{product.name}</h3>
          <span className="text-xs font-bold bg-gray-200 text-gray-800 px-2 py-1 rounded uppercase border border-gray-300">
            {product.category}
          </span>
        </div>

        {/* Slug plus foncé pour être lisible */}
        <div className="text-sm text-gray-600 mb-4 font-mono truncate">
          {product.slug}
        </div>
      </div>

      <div className="bg-gray-100 border border-gray-200 p-3 rounded-lg flex items-center justify-between">
        <span className="text-sm font-bold text-gray-700">Stock actuel :</span>

        <div className="flex items-center gap-3 bg-white px-2 py-1 rounded border border-gray-300">
          <button
            onClick={() => updateStock(stock - 1)}
            disabled={isUpdating || stock <= 0}
            className="w-8 h-8 flex items-center justify-center bg-red-100 text-red-700 rounded hover:bg-red-200 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            <Minus size={16} strokeWidth={3} />
          </button>

          {/* Stock en gros et noir */}
          <span className="font-bold text-xl w-8 text-center text-gray-900">{stock}</span>

          <button
            onClick={() => updateStock(stock + 1)}
            disabled={isUpdating}
            className="w-8 h-8 flex items-center justify-center bg-green-100 text-green-700 rounded hover:bg-green-200 disabled:opacity-50 transition"
          >
            <Plus size={16} strokeWidth={3} />
          </button>
        </div>
      </div>
    </div>
  );
}