"use client";

// Note: On utilise "use client" ici pour simplifier la gestion d'état 
// avec le WebSocket sur toute la page admin.
import { useState, useEffect } from "react";
import { CreateProductForm } from "../../components/CreateProductForm";
import { AdminProductCard } from "../../components/AdminProductCard";
import { useSocket } from "../../hooks/use-socket";

export default function AdminPage() {
  const [products, setProducts] = useState<any[]>([]);
  const socketData = useSocket();

  // Charger les produits au montage
  useEffect(() => {
    fetch("http://127.0.0.1:8080/products")
      .then(res => res.json())
      .then(data => setProducts(data))
      .catch(err => console.error(err));
  }, []);

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Back Office</h1>
            <p className="text-gray-500">Gestion des stocks & catalogue</p>
          </div>
          <a href="/" className="text-blue-600 hover:underline">
            Retour au site
          </a>
        </header>

        {/* Formulaire d'ajout */}
        <CreateProductForm />

        <div className="my-8 border-t border-gray-300"></div>

        {/* Grille de gestion */}
        <h2 className="text-xl font-bold mb-4 text-gray-800">Gestion des Stocks</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {products.map(product => (
            <AdminProductCard 
              key={product.id} 
              product={product} 
              socketData={socketData} 
            />
          ))}
        </div>
      </div>
    </main>
  );
}