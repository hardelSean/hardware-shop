"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";

export function CreateProductForm() {
  const [loading, setLoading] = useState(false);
  
  // États du formulaire
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    category: "GPU",
    price: "", // On le gère en string pour l'input
    image: "",
    stock: "0"
  });

  // Gestion dynamique des Specs (JSONB)
  const [specs, setSpecs] = useState<{key: string, value: string}[]>([
    { key: "", value: "" } // Une ligne vide par défaut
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

    // 1. Transformer le tableau de specs en Objet JSON
    const specsObject: Record<string, string> = {};
    specs.forEach(s => {
      if(s.key && s.value) specsObject[s.key] = s.value;
    });

    // 2. Préparer le payload (Prix en centimes !)
    const payload = {
      ...formData,
      price: Math.round(parseFloat(formData.price) * 100), // 10.99 -> 1099
      stock: parseInt(formData.stock),
      specs: specsObject
    };

    try {
      const res = await fetch("http://127.0.0.1:8080/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        alert("Produit créé !");
        window.location.reload(); // Pour rafraîchir la liste en dessous
      } else {
        alert("Erreur lors de la création");
      }
    } catch (err) {
      console.error(err);
      alert("Erreur réseau");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 mb-8">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        Ajouter un produit
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input 
            required placeholder="Nom du produit" 
            className="border p-2 rounded w-full"
            value={formData.name}
            onChange={e => setFormData({...formData, name: e.target.value})}
          />
          <input 
            required placeholder="Slug (ex: rtx-4090)" 
            className="border p-2 rounded w-full"
            value={formData.slug}
            onChange={e => setFormData({...formData, slug: e.target.value})}
          />
          <select 
            className="border p-2 rounded w-full"
            value={formData.category}
            onChange={e => setFormData({...formData, category: e.target.value})}
          >
            <option value="GPU">GPU</option>
            <option value="CPU">CPU</option>
            <option value="RAM">RAM</option>
            <option value="STORAGE">STORAGE</option>
            <option value="PERIPHERAL">PERIPHERAL</option>
          </select>
          <div className="flex gap-2">
            <input 
              required type="number" step="0.01" placeholder="Prix (€)" 
              className="border p-2 rounded w-full"
              value={formData.price}
              onChange={e => setFormData({...formData, price: e.target.value})}
            />
             <input 
              required type="number" placeholder="Stock initial" 
              className="border p-2 rounded w-full"
              value={formData.stock}
              onChange={e => setFormData({...formData, stock: e.target.value})}
            />
          </div>
        </div>

        <input 
          placeholder="URL de l'image" 
          className="border p-2 rounded w-full"
          value={formData.image}
          onChange={e => setFormData({...formData, image: e.target.value})}
        />

        {/* Section Spécifications Dynamiques */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <label className="block text-sm font-medium text-gray-700 mb-2">Specs Techniques (JSON)</label>
          {specs.map((spec, index) => (
            <div key={index} className="flex gap-2 mb-2">
              <input 
                placeholder="Caractéristique (ex: vram)" 
                className="border p-2 rounded flex-1 text-sm"
                value={spec.key}
                onChange={e => updateSpec(index, 'key', e.target.value)}
              />
              <input 
                placeholder="Valeur (ex: 24GB)" 
                className="border p-2 rounded flex-1 text-sm"
                value={spec.value}
                onChange={e => updateSpec(index, 'value', e.target.value)}
              />
              <button type="button" onClick={() => removeSpec(index)} className="text-red-500 hover:text-red-700">
                <X size={20}/>
              </button>
            </div>
          ))}
          <button type="button" onClick={addSpec} className="text-sm text-blue-600 flex items-center gap-1 hover:underline">
            <Plus size={16}/> Ajouter une ligne
          </button>
        </div>

        <button 
          type="submit" 
          disabled={loading}
          className="w-full bg-black text-white py-3 rounded-lg font-bold hover:bg-gray-800 disabled:opacity-50"
        >
          {loading ? "Création..." : "Ajouter au catalogue"}
        </button>
      </form>
    </div>
  );
}