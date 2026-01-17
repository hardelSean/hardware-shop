"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import type { Product } from "@repo/types";
import { ShoppingCart } from "lucide-react";
import { useCart } from "../context/CartContext";

interface ProductCardProps {
  product: Product & { id: number };
  socketData: any;
}

export function ProductCard({ product, socketData }: ProductCardProps) {
  const [realStock, setRealStock] = useState(product.stock);
  const [flash, setFlash] = useState(false);

  const { addToCart, items } = useCart();

  const cartItem = items.find((item) => item.id === product.id);
  const quantityInCart = cartItem ? cartItem.quantity : 0;

  const availableStock = realStock - quantityInCart;

  useEffect(() => {
    if (socketData &&
      socketData.type === 'STOCK_UPDATE' &&
      socketData.productId === product.id) {

      setRealStock(socketData.newStock);
      setFlash(true);
      setTimeout(() => setFlash(false), 300);
    }
  }, [socketData, product.id]);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    addToCart(product, realStock);

    setFlash(true);
    setTimeout(() => setFlash(false), 300);
  };

  return (
    <div className={`border rounded-xl shadow-sm transition-all duration-300 overflow-hidden flex flex-col ${flash ? 'bg-green-100 ring-2 ring-green-500' : 'bg-white'}`}>

      <Link href={`/products/${product.slug}`} className="relative aspect-square bg-gray-100 block overflow-hidden group">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 font-medium">
            No Image
          </div>
        )}

        {quantityInCart > 0 && (
          <div className="absolute top-2 right-2 bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded-full shadow-md border border-white">
            {quantityInCart} dans le panier
          </div>
        )}
      </Link>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex justify-between items-start mb-2">
          <span className="bg-gray-100 text-gray-600 text-[10px] px-2 py-1 rounded font-bold uppercase tracking-wide">
            {product.category}
          </span>
          <p className="font-bold text-lg text-blue-600">{(product.price / 100).toFixed(2)} €</p>
        </div>

        <Link href={`/products/${product.slug}`} className="hover:underline decoration-gray-400 underline-offset-4">
          <h3 className="text-lg font-bold text-gray-900 line-clamp-1">{product.name}</h3>
        </Link>

        <div className="mt-3 text-sm text-gray-500 space-y-1 mb-4 flex-1">
          {product.specs && Object.entries(product.specs).slice(0, 3).map(([key, val]) => (
            <div key={key} className="flex justify-between border-b border-gray-100 pb-1 last:border-0">
              <span className="capitalize text-xs">{key}</span>
              <span className="font-medium text-gray-700 text-xs truncate max-w-[100px]">{String(val)}</span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-t pt-4 mt-auto">
          <div className={`font-medium text-sm ${availableStock > 0 ? 'text-green-600' : 'text-orange-500'}`}>
            {realStock === 0
              ? <span className="text-red-600">Rupture définitive</span>
              : availableStock > 0
                ? `${availableStock} dispo`
                : <span className="text-orange-500">Max atteint</span>
            }
          </div>

          <button
            onClick={handleAddToCart}
            disabled={availableStock <= 0}
            className="bg-black hover:bg-gray-800 text-white p-2.5 rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg hover:shadow-xl active:scale-95"
          >
            <ShoppingCart size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}