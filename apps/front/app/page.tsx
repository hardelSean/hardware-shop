"use client";

import { useEffect, useState } from "react";
import { ProductCard } from "../components/ProductCard";
import type { Product } from "@repo/types";
import { Search, SlidersHorizontal, ArrowUpDown } from "lucide-react";
import { CustomDropdown } from "../components/CustomDropdown";

export default function HomePage() {
  const [products, setProducts] = useState<(Product & { id: number })[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<(Product & { id: number })[]>([]);
  const [socketData, setSocketData] = useState<any>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [sortOrder, setSortOrder] = useState<"ASC" | "DESC" | "NONE">("NONE");

  const categories = ["ALL", ...Array.from(new Set(products.map((p) => p.category)))];

  const categoryOptions = categories.map(cat => ({
    label: cat === 'ALL' ? 'Toutes catégories' : cat,
    value: cat
  }));

  const sortOptions = [
    { label: 'Tri par défaut', value: 'NONE' },
    { label: 'Prix croissant', value: 'ASC' },
    { label: 'Prix décroissant', value: 'DESC' }
  ];

  useEffect(() => {
    fetch((process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080") + "/products")
      .then((res) => res.json())
      .then((data) => {
        setProducts(data);
        setFilteredProducts(data);
      });

    const ws = new WebSocket(process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8080");

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "STOCK_UPDATE") {
        setSocketData(data);
      }
    };

    return () => ws.close();
  }, []);

  useEffect(() => {
    let result = [...products];

    // 1. Recherche
    if (searchTerm) {
      const lowerTerm = searchTerm.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(lowerTerm) ||
        p.category.toLowerCase().includes(lowerTerm)
      );
    }

    // 2. Filtre Catégorie
    if (selectedCategory !== "ALL") {
      result = result.filter(p => p.category === selectedCategory);
    }

    // 3. Tri
    if (sortOrder === "ASC") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortOrder === "DESC") {
      result.sort((a, b) => b.price - a.price);
    }

    setFilteredProducts(result);
  }, [searchTerm, selectedCategory, sortOrder, products]);

  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">

        <div className="mb-8 text-center sm:text-left">
          <h1 className="text-4xl font-black text-gray-900 mb-2">Nos Produits</h1>
          <p className="text-gray-600 font-medium">Les meilleures références pour votre setup.</p>
        </div>

        {/* BARRE D'OUTILS */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-200 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">

          {/* Recherche */}
          <div className="relative w-full md:w-96 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors" size={20} />
            <input
              type="text"
              placeholder="Rechercher (ex: RTX 4090)..."
              className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent rounded-xl text-gray-900 font-medium placeholder:text-gray-400 focus:bg-white focus:border-black focus:ring-0 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex w-full md:w-auto gap-3 flex-col sm:flex-row z-40">

            {/* DROPDOWN CATEGORIE */}
            <div className="w-full sm:w-auto min-w-[200px]">
              <CustomDropdown
                value={selectedCategory}
                options={categoryOptions}
                onChange={setSelectedCategory}
                icon={SlidersHorizontal}
              />
            </div>

            {/* DROPDOWN TRI */}
            <div className="w-full sm:w-auto min-w-[200px]">
              <CustomDropdown
                value={sortOrder}
                options={sortOptions}
                onChange={(val) => setSortOrder(val as any)}
                icon={ArrowUpDown}
              />
            </div>

          </div>
        </div>

        {/* Grille Produits */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 z-0">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                socketData={socketData}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-200 border-dashed">
            <p className="text-xl text-gray-900 font-bold mb-2">Oups, aucun résultat 🕵️‍♂️</p>
            <button
              onClick={() => { setSearchTerm(""); setSelectedCategory("ALL"); }}
              className="mt-4 text-white bg-black px-6 py-3 rounded-xl font-bold hover:bg-gray-800 transition"
            >
              Réinitialiser tout
            </button>
          </div>
        )}
      </div>
    </main>
  );
}