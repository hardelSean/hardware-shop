"use client";

import { useState } from "react";
import { Plus, X, Loader2, AlertCircle, Image as ImageIcon } from "lucide-react";

export function CreateProductForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);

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

  const formatErrorMessage = (data: any): string => {
    const rawError = JSON.stringify(data).toLowerCase();

    // 1. Détection explicite du doublon (Postgres error code)
    if (rawError.includes("products_slug_unique") || rawError.includes("duplicate key")) {
      return "⚠️ Ce Slug est déjà utilisé. Impossible de créer deux produits avec le même identifiant URL.";
    }

    // 2. Erreurs de validation Zod
    if (Array.isArray(data)) return "Données invalides. Vérifiez le format des champs.";

    // 3. Heuristique pour les erreurs Drizzle/Postgres tronquées
    // Si "failed query" sur un insert sans autre précision, c'est généralement un conflit de clé unique
    if (rawError.includes("failed query") && rawError.includes("insert into")) {
      return "⛔ Erreur d'enregistrement : Il est fort probable que ce Slug (URL) existe déjà.";
    }

    // 4. Erreurs de types et contraintes
    if (rawError.includes("null value") || rawError.includes("not-null")) {
      return "Tous les champs obligatoires doivent être remplis.";
    }
    if (rawError.includes("invalid url") || rawError.includes("validation error")) {
      return "L'URL de l'image est invalide.";
    }
    if (rawError.includes("invalid input syntax")) {
      return "Le format d'un nombre est incorrect.";
    }

    return data.message || "Erreur serveur inconnue. Réessayez plus tard.";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const priceValue = parseFloat(formData.price);
    const stockValue = parseInt(formData.stock);

    if (isNaN(priceValue) || priceValue < 0) {
      setError("Le prix ne peut pas être négatif.");
      setLoading(false);
      return;
    }

    if (isNaN(stockValue) || stockValue < 0) {
      setError("Le stock ne peut pas être négatif.");
      setLoading(false);
      return;
    }

    const specsObject: Record<string, string> = {};
    specs.forEach(s => {
      if (s.key && s.value) specsObject[s.key] = s.value;
    });

    const payload = {
      ...formData,
      price: Math.round(priceValue * 100),
      stock: stockValue,
      image: formData.image.trim() === "" ? null : formData.image,
      specs: specsObject
    };

    try {
      const res = await fetch("http://localhost:8080/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok) {
        alert("✅ Produit créé avec succès !");
        window.location.reload();
      } else {
        setError(formatErrorMessage(data));
      }
    } catch (err) {
      console.error(err);
      setError("Impossible de contacter le serveur (Backend hors ligne ?).");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "border border-gray-300 bg-white text-gray-900 p-2.5 rounded-lg w-full focus:ring-2 focus:ring-black focus:border-black placeholder:text-gray-500";
  const showPreview = formData.image.length > 10 && (formData.image.startsWith("http"));

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 mb-8">
      <h2 className="text-xl font-bold mb-6 text-gray-900 flex items-center gap-2">
        ✨ Ajouter un produit
      </h2>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-300">
          <AlertCircle size={20} className="shrink-0" />
          <span className="font-bold text-sm">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Nom du produit *</label>
            <input
              required
              placeholder="Ex: GeForce RTX 4090"
              className={inputClass}
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Slug (Unique) *</label>
            <input
              required
              placeholder="Ex: rtx-4090-asus"
              className={inputClass}
              value={formData.slug}
              onChange={e => setFormData({ ...formData, slug: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Catégorie *</label>
            <select
              required
              className={inputClass}
              value={formData.category}
              onChange={e => setFormData({ ...formData, category: e.target.value })}
            >
              <option value="GPU">GPU</option>
              <option value="CPU">CPU</option>
              <option value="RAM">RAM</option>
              <option value="STORAGE">STORAGE</option>
              <option value="PERIPHERAL">PERIPHERAL</option>
            </select>
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-bold text-gray-700 mb-1">Prix (€) *</label>
              <input
                required
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                className={inputClass}
                value={formData.price}
                onChange={e => setFormData({ ...formData, price: e.target.value })}
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-bold text-gray-700 mb-1">Stock Initial *</label>
              <input
                required
                type="number"
                min="0"
                placeholder="0"
                className={inputClass}
                value={formData.stock}
                onChange={e => setFormData({ ...formData, stock: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div className="flex gap-4 items-start">
          <div className="flex-1">
            <label className="block text-sm font-bold text-gray-700 mb-1">URL de l'image (Optionnel)</label>
            <input
              placeholder="https://..."
              className={inputClass}
              value={formData.image}
              onChange={e => {
                setFormData({ ...formData, image: e.target.value });
                setImageError(false);
              }}
            />
          </div>

          <div className="w-16 h-16 bg-gray-100 rounded border border-gray-300 flex items-center justify-center overflow-hidden mt-6 shrink-0 relative">
            {showPreview && !imageError ? (
              <img
                src={formData.image}
                alt="Aperçu"
                className="w-full h-full object-cover"
                onError={() => setImageError(true)}
              />
            ) : (
              <ImageIcon className={`text-gray-400 ${imageError ? 'opacity-50' : ''}`} />
            )}

            {imageError && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-100/80 text-red-500 font-bold text-xs text-center p-1">
                Lien HS
              </div>
            )}
          </div>
        </div>

        <div className="bg-gray-100 p-4 rounded-lg border border-gray-200">
          <label className="block text-sm font-bold text-gray-800 mb-3">
            🔧 Specs Techniques (JSON Dynamique)
          </label>

          {specs.map((spec, index) => (
            <div key={index} className="flex gap-2 mb-3">
              <input
                placeholder="Caractéristique"
                className={`${inputClass} text-sm`}
                value={spec.key}
                onChange={e => updateSpec(index, 'key', e.target.value)}
              />
              <input
                placeholder="Valeur"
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