"use client";

import { useSocket } from "../hooks/use-socket";
import { ProductCard } from "./ProductCard";

export function ProductGrid({ products }: { products: any[] }) {
  const socketData = useSocket(); // Une seule connexion pour toute la grille

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map((product) => (
        <ProductCard 
          key={product.id} 
          product={product} 
          socketData={socketData} 
        />
      ))}
    </div>
  );
}