"use client";

import { useCart } from "../../context/CartContext";
import { Trash2, ArrowRight, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";

export default function CartPage() {
    const { items, removeFromCart, clearCart, cartTotal } = useCart();
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleCheckout = async () => {
        const token = Cookies.get("token");

        if (!token) {
            alert("Veuillez vous connecter pour valider votre panier.");
            router.push("/login");
            return;
        }

        if (!confirm("Valider la commande ?")) return;
        setLoading(true);

        try {
            const payload = {
                items: items.map(item => ({
                    id: item.id,
                    quantity: item.quantity
                }))
            };

            const res = await fetch((process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080") + "/orders", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || "Erreur lors de la commande");
            }

            clearCart();
            alert("✅ " + data.message);
            router.push("/orders");

        } catch (error: any) {
            console.error(error);
            alert("❌ " + error.message);
        } finally {
            setLoading(false);
        }
    };

    if (items.length === 0) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 text-center max-w-md w-full">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                        <ShoppingBag size={32} />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Votre panier est vide</h1>
                    <p className="text-gray-500 mb-8">Allez jeter un œil à nos dernières nouveautés !</p>
                    <Link href="/" className="block w-full bg-black text-white py-3 rounded-lg font-bold hover:bg-gray-800 transition">
                        Retour au catalogue
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6">
            <div className="max-w-5xl mx-auto">
                <h1 className="text-3xl font-extrabold text-gray-900 mb-8 flex items-center gap-3">
                    🛒 Mon Panier <span className="text-lg font-medium text-gray-500">({items.length} articles)</span>
                </h1>

                <div className="flex flex-col lg:flex-row gap-8">

                    <div className="flex-1 space-y-4">
                        {items.map((item) => (
                            <div key={item.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex items-center gap-4">

                                <div className="w-24 h-24 bg-gray-100 rounded-lg overflow-hidden shrink-0 border border-gray-100">
                                    {item.image ? (
                                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-300 font-bold text-xs">No IMG</div>
                                    )}
                                </div>

                                <div className="flex-1">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <span className="text-xs font-bold text-blue-600 uppercase mb-1 block">{item.category}</span>
                                            <h3 className="font-bold text-gray-900 text-lg leading-tight">{item.name}</h3>
                                        </div>
                                        <button
                                            onClick={() => removeFromCart(item.id!)}
                                            className="text-gray-400 hover:text-red-500 p-2 transition"
                                            title="Retirer du panier"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>

                                    <div className="mt-4 flex items-end justify-between">
                                        <div className="flex items-center gap-3 text-sm font-medium text-gray-600 bg-gray-50 px-3 py-1 rounded-lg border border-gray-200">
                                            <span>Quantité : {item.quantity}</span>
                                        </div>
                                        <span className="font-bold text-lg text-gray-900">
                                            {((item.price * item.quantity) / 100).toFixed(2)} €
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="lg:w-96">
                        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 sticky top-24">
                            <h2 className="text-xl font-bold text-gray-900 mb-6">Résumé</h2>

                            <div className="space-y-3 mb-6">
                                <div className="flex justify-between text-gray-600">
                                    <span>Sous-total</span>
                                    <span>{(cartTotal / 100).toFixed(2)} €</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Livraison</span>
                                    <span className="text-green-600 font-medium">Offerte</span>
                                </div>
                                <div className="h-px bg-gray-200 my-4"></div>
                                <div className="flex justify-between text-xl font-bold text-gray-900">
                                    <span>Total</span>
                                    <span>{(cartTotal / 100).toFixed(2)} €</span>
                                </div>
                            </div>

                            <button
                                onClick={handleCheckout}
                                disabled={loading}
                                className="w-full bg-black text-white py-4 rounded-xl font-bold text-lg hover:bg-gray-800 transition shadow-lg hover:shadow-xl active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {loading ? "Validation..." : "Commander"}
                                {!loading && <ArrowRight size={20} />}
                            </button>

                            <p className="text-xs text-gray-400 text-center mt-4">
                                Paiement sécurisé et expédition sous 24h.
                            </p>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}