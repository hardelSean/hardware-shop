import { ProductGrid } from "../components/ProductGrid";

// Récupération des données côté serveur (SSR)
async function getProducts() {
  try {
    const res = await fetch('http://localhost:8080/products', { 
      cache: 'no-store' // IMPORTANT : Pour ne pas mettre en cache statique
    });
    if (!res.ok) return [];
    return res.json();
  } catch (e) {
    console.error("Le Back est peut-être éteint ?", e);
    return [];
  }
}

export default async function Home() {
  const products = await getProducts();

  return (
    <main className="min-h-screen bg-gray-50 p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <header className="mb-12 text-center">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-2">
            Hardware Shop <span className="text-blue-600">Pro</span>
          </h1>
          <p className="text-gray-500">Stock synchronisé en temps réel via WebSocket</p>
        </header>

        {products.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-lg shadow">
            <h2 className="text-xl font-semibold text-gray-700">Aucun produit trouvé</h2>
            <p className="text-gray-500">Vérifiez que le Backend (port 8080) est lancé.</p>
          </div>
        ) : (
          <ProductGrid products={products} />
        )}
      </div>
    </main>
  );
}