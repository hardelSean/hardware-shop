"use client";

import { useState, useEffect } from "react";
import type { Product } from "@repo/types";
import { Plus, Minus, Trash2, Loader2 } from "lucide-react";

interface AdminCardProps {
  product: Product & { id: number };
  socketData: any;
}

export function AdminProductCard({ product, socketData }: AdminCardProps) {
  const [stock, setStock] = useState(product.stock);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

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
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/products/${product.id}/stock`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: diff })
      });
    } catch (e) {
      console.error(e);
      alert("Erreur update stock");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce produit définitivement ?")) return;

    setIsDeleting(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/products/${product.id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        window.location.reload();
      } else {
        alert("Impossible de supprimer le produit.");
      }
    } catch (error) {
      console.error(error);
      alert("Erreur réseau.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="bg-white border border-gray-300 rounded-lg p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between relative group">

      <button
        onClick={handleDelete}
        disabled={isDeleting}
        className="absolute top-3 right-3 text-gray-400 hover:text-red-600 p-1 rounded-md transition-colors disabled:opacity-50"
        title="Supprimer le produit"
      >
        {isDeleting ? <Loader2 size={18} className="animate-spin text-red-600" /> : <Trash2 size={18} />}
      </button>

      <div>
        <div className="flex justify-between items-start mb-1 pr-8">
          <h3 className="font-bold text-lg text-gray-900 line-clamp-1">{product.name}</h3>
        </div>

        <div className="flex gap-2 items-center mb-4">
          <span className="text-xs font-bold bg-gray-100 text-gray-700 px-2 py-1 rounded uppercase border border-gray-200">
            {product.category}
          </span>
          <span className="text-xs text-gray-500 font-mono truncate max-w-[150px]">
            {product.slug}
          </span>
        </div>
      </div>

      <div className="bg-gray-50 border border-gray-200 p-3 rounded-lg flex items-center justify-between">
        <span className="text-sm font-bold text-gray-700">Stock actuel :</span>

        <div className="flex items-center gap-3 bg-white px-2 py-1 rounded border border-gray-300">
          <button
            onClick={() => updateStock(stock - 1)}
            disabled={isUpdating || stock <= 0}
            className="w-8 h-8 flex items-center justify-center bg-red-50 text-red-700 rounded hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed transition border border-red-100"
          >
            <Minus size={16} strokeWidth={3} />
          </button>

          <span className="font-bold text-xl w-8 text-center text-gray-900">{stock}</span>

          <button
            onClick={() => updateStock(stock + 1)}
            disabled={isUpdating}
            className="w-8 h-8 flex items-center justify-center bg-green-50 text-green-700 rounded hover:bg-green-100 disabled:opacity-50 transition border border-green-100"
          >
            <Plus size={16} strokeWidth={3} />
          </button>
        </div>
      </div>
    </div>
  );
}