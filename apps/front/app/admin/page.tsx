"use client";

import { useState, useEffect } from "react";
import { CreateProductForm } from "../../components/CreateProductForm";
import { AdminProductCard } from "../../components/AdminProductCard";
import { useSocket } from "../../hooks/use-socket";
import { ArrowLeft } from "lucide-react";

export default function AdminPage() {
  const [products, setProducts] = useState<any[]>([]);
  const socketData = useSocket();

  useEffect(() => {
    fetch("http://localhost:8080/products")
      .then(res => res.json())
      .then(data => setProducts(data))
      .catch(err => console.error("Erreur chargement produits:", err));
  }, []);

  return (
    <main className="min-h-screen bg-gray-50 p-6 md:p-12 font-sans text-gray-900">
      <div className="max-w-5xl mx-auto">

        {/* En-tête */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Back Office</h1>
            <p className="text-gray-600 mt-1 text-lg">Gestion des stocks & catalogue produits</p>
          </div>
          <a
            href="/"
            className="group flex items-center gap-2 text-gray-600 hover:text-black font-medium transition-colors border border-gray-300 px-4 py-2 rounded-lg bg-white hover:bg-gray-100"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            Retour au site
          </a>
        </header>

        {/* Formulaire d'ajout */}
        <CreateProductForm />

        <div className="my-12 border-t border-gray-300"></div>

        {/* Grille de gestion */}
        <div className="flex items-center gap-3 mb-6">
          <h2 className="text-2xl font-bold text-gray-900">📦 Gestion des Stocks</h2>
          <span className="bg-gray-200 text-gray-700 px-3 py-1 rounded-full text-sm font-bold">
            {products.length} produits
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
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