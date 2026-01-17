"use client";

import { useState } from "react";
import { Plus, X, Loader2 } from "lucide-react"; // J'ajoute un loader pour le style

export function CreateProductForm() {
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    category: "GPU",
    price: "",
    image: "",
    stock: "0"
  });

  const [specs, setSpecs] = useState<{ key: string, value: string }[]>([
    { key: "", value: "" }
  ]);

  const addSpec = () => setSpecs([...specs, { key: "", value: "" }]);

  const removeSpec = (index: number) => {
    const newSpecs = [...specs];
    newSpecs.splice(index, 1);
    setSpecs(newSpecs);
  };

  const updateSpec = (index: number, field: 'key' | 'value', val: string) => {
    const newSpecs = [...specs];
    newSpecs[index][field] = val;
    setSpecs(newSpecs);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const specsObject: Record<string, string> = {};
    specs.forEach(s => {
      if (s.key && s.value) specsObject[s.key] = s.value;
    });

    // Conversion Prix et Stock
    const payload = {
      ...formData,
      price: Math.round(parseFloat(formData.price) * 100),
      stock: parseInt(formData.stock),
      specs: specsObject
    };

    try {
      // Attention à bien mettre l'IP locale ou localhost selon ta config
      const res = await fetch("http://localhost:8080/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        alert("✅ Produit créé avec succès !");
        window.location.reload();
      } else {
        alert("❌ Erreur lors de la création");
      }
    } catch (err) {
      console.error(err);
      alert("❌ Erreur réseau (Vérifie que le back tourne)");
    } finally {
      setLoading(false);
    }
  };

  // Classe utilitaire pour les inputs (plus foncé)
  const inputClass = "border border-gray-300 bg-white text-gray-900 p-2.5 rounded-lg w-full focus:ring-2 focus:ring-black focus:border-black placeholder:text-gray-500";

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 mb-8">
      <h2 className="text-xl font-bold mb-6 text-gray-900 flex items-center gap-2">
        ✨ Ajouter un produit
      </h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Nom du produit</label>
            <input
              required placeholder="Ex: GeForce RTX 4090"
              className={inputClass}
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Slug (URL)</label>
            <input
              required placeholder="Ex: rtx-4090-asus"
              className={inputClass}
              value={formData.slug}
              onChange={e => setFormData({ ...formData, slug: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Catégorie</label>
            <select
              className={inputClass}
              value={formData.category}
              onChange={e => setFormData({ ...formData, category: e.target.value })}
            >
              <option value="GPU">GPU (Carte Graphique)</option>
              <option value="CPU">CPU (Processeur)</option>
              <option value="RAM">RAM (Mémoire)</option>
              <option value="STORAGE">STORAGE (Disque Dur)</option>
              <option value="PERIPHERAL">PERIPHERAL (Accessoire)</option>
            </select>
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-bold text-gray-700 mb-1">Prix (€)</label>
              <input
                required type="number" step="0.01" placeholder="0.00"
                className={inputClass}
                value={formData.price}
                onChange={e => setFormData({ ...formData, price: e.target.value })}
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-bold text-gray-700 mb-1">Stock Initial</label>
              <input
                required type="number" placeholder="0"
                className={inputClass}
                value={formData.stock}
                onChange={e => setFormData({ ...formData, stock: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">URL de l'image</label>
          <input
            placeholder="https://..."
            className={inputClass}
            value={formData.image}
            onChange={e => setFormData({ ...formData, image: e.target.value })}
          />
        </div>

        {/* Section Spécifications Dynamiques (JSONB) */}
        <div className="bg-gray-100 p-4 rounded-lg border border-gray-200">
          <label className="block text-sm font-bold text-gray-800 mb-3">
            🔧 Specs Techniques (JSON Dynamique)
          </label>

          {specs.map((spec, index) => (
            <div key={index} className="flex gap-2 mb-3">
              <input
                placeholder="Caractéristique (ex: vram)"
                className={`${inputClass} text-sm`}
                value={spec.key}
                onChange={e => updateSpec(index, 'key', e.target.value)}
              />
              <input
                placeholder="Valeur (ex: 24GB)"
                className={`${inputClass} text-sm`}
                value={spec.value}
                onChange={e => updateSpec(index, 'value', e.target.value)}
              />
              <button
                type="button"
                onClick={() => removeSpec(index)}
                className="bg-white border border-gray-300 text-red-500 hover:bg-red-50 hover:border-red-200 p-2 rounded-lg transition"
              >
                <X size={20} />
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={addSpec}
            className="text-sm font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1 mt-2"
          >
            <Plus size={18} /> Ajouter une ligne
          </button>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-black text-white py-3 rounded-lg font-bold hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 transition-all"
        >
          {loading && <Loader2 className="animate-spin" size={20} />}
          {loading ? "Création en cours..." : "Ajouter au catalogue"}
        </button>
      </form>
    </div>
  );
}