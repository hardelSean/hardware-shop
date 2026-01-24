"use client";

import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, Package, Calendar, MapPin, ShoppingBag } from "lucide-react";

export default function OrdersPage() {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const fetchOrders = async () => {
            const token = Cookies.get("token");

            // Si pas connecté, on renvoie au login
            if (!token) {
                router.push("/login");
                return;
            }

            try {
                const res = await fetch((process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080") + "/my-orders", {
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                });

                if (res.ok) {
                    const data = await res.json();
                    setOrders(data);
                } else {
                    // Si le token est invalide (ex: expiré)
                    if (res.status === 401) {
                        Cookies.remove("token");
                        router.push("/login");
                    }
                }
            } catch (err) {
                console.error("Erreur chargement commandes:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, [router]);

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'PENDING': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'PAID': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'SHIPPED': return 'bg-purple-100 text-purple-800 border-purple-200';
            case 'DELIVERED': return 'bg-green-100 text-green-800 border-green-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Loader2 className="animate-spin w-10 h-10 text-gray-400" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6">
            <div className="max-w-4xl mx-auto">

                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                        <Package className="w-8 h-8" /> Mes Commandes
                    </h1>
                    <Link href="/" className="text-sm font-medium text-blue-600 hover:underline">
                        Continuer mes achats
                    </Link>
                </div>

                {orders.length === 0 ? (
                    <div className="bg-white p-12 rounded-2xl shadow-sm border border-gray-200 text-center">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                            <ShoppingBag size={32} />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 mb-2">Aucune commande trouvée</h2>
                        <p className="text-gray-500 mb-6">Vous n'avez pas encore craqué pour du nouveau matos ?</p>
                        <Link href="/" className="inline-block bg-black text-white px-6 py-3 rounded-lg font-bold hover:bg-gray-800 transition">
                            Voir le catalogue
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {orders.map((order) => (
                            <div key={order.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">

                                {/* En-tête de la commande */}
                                <div className="bg-gray-50/50 px-6 py-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-gray-100">
                                    <div className="flex gap-6">
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Commande</p>
                                            <p className="font-bold text-gray-900">#{order.id}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Date</p>
                                            <div className="flex items-center gap-1.5 text-sm font-medium text-gray-700">
                                                <Calendar size={14} className="text-gray-400" />
                                                {new Date(order.createdAt).toLocaleDateString()}
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Total</p>
                                            <p className="font-bold text-gray-900">{(order.total / 100).toFixed(2)} €</p>
                                        </div>
                                    </div>

                                    <div>
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusStyle(order.status)}`}>
                                            {order.status === 'PAID' ? 'Payé / En préparation' : order.status}
                                        </span>
                                    </div>
                                </div>

                                {/* Liste des produits */}
                                <div className="p-6 divide-y divide-gray-100">
                                    {order.items.map((item: any) => (
                                        <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between group">
                                            <div className="flex items-center gap-4">
                                                {/* Image produit */}
                                                <div className="w-16 h-16 bg-gray-100 rounded-lg border border-gray-200 overflow-hidden flex-shrink-0">
                                                    {item.product.image ? (
                                                        <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">No img</div>
                                                    )}
                                                </div>

                                                <div>
                                                    <Link href={`/products/${item.product.slug}`} className="font-bold text-gray-900 hover:text-blue-600 transition">
                                                        {item.product.name}
                                                    </Link>
                                                    <div className="flex items-center gap-3 mt-1">
                                                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-medium">
                                                            Qté: {item.quantity}
                                                        </span>
                                                        <span className="text-sm text-gray-500">
                                                            Prix unitaire: {(item.price / 100).toFixed(2)} €
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <p className="font-bold text-gray-900">
                                                {((item.price * item.quantity) / 100).toFixed(2)} €
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                {/* Footer commande (optionnel) */}
                                <div className="bg-gray-50 px-6 py-3 border-t border-gray-100 text-xs text-gray-500 flex items-center gap-2">
                                    <MapPin size={14} /> Livraison standard (Offerte)
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}