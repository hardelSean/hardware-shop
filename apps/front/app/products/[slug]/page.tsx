import Link from "next/link";
import { ArrowLeft, Check, X, ShoppingCart } from "lucide-react";
import type { Product } from "@repo/types";

async function getProduct(slug: string): Promise<Product | null> {
    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/products/${slug}`, {
            cache: "no-store",
        });

        if (!res.ok) return null;
        return res.json();
    } catch (e) {
        return null;
    }
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const product = await getProduct(slug);

    if (!product) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center">
                <h1 className="text-2xl font-bold mb-4">Produit introuvable 😕</h1>
                <Link href="/" className="text-blue-600 hover:underline">Retour au catalogue</Link>
            </div>
        );
    }

    const specs = product.specs as Record<string, string>;
    const isOutOfStock = product.stock <= 0;

    return (
        <div className="min-h-screen bg-gray-50 py-10 px-6">
            <div className="max-w-6xl mx-auto">

                <Link
                    href="/"
                    className="inline-flex items-center gap-2 text-gray-600 hover:text-black mb-8 transition font-medium"
                >
                    <ArrowLeft size={20} />
                    Retour au catalogue
                </Link>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="grid grid-cols-1 md:grid-cols-2">

                        <div className="bg-gray-100 p-8 flex items-center justify-center border-r border-gray-100">
                            {product.image ? (
                                <img
                                    src={product.image}
                                    alt={product.name}
                                    className="max-h-[500px] object-contain drop-shadow-xl hover:scale-105 transition duration-500"
                                />
                            ) : (
                                <div className="text-gray-400 font-bold text-xl">Aucune image</div>
                            )}
                        </div>

                        <div className="p-8 md:p-12 flex flex-col">
                            <div className="mb-auto">
                                <span className="inline-block bg-black text-white text-xs font-bold px-3 py-1 rounded-full mb-4 uppercase tracking-wider">
                                    {product.category}
                                </span>

                                <h1 className="text-4xl font-extrabold text-gray-900 mb-4 leading-tight">
                                    {product.name}
                                </h1>

                                <div className="flex items-center gap-4 mb-8">
                                    <span className="text-3xl font-bold text-gray-900">
                                        {(product.price / 100).toFixed(2)} €
                                    </span>

                                    {isOutOfStock ? (
                                        <span className="flex items-center gap-1.5 text-red-600 bg-red-50 px-3 py-1 rounded-lg font-bold text-sm border border-red-100">
                                            <X size={16} /> Rupture de stock
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-1.5 text-green-700 bg-green-50 px-3 py-1 rounded-lg font-bold text-sm border border-green-100">
                                            <Check size={16} /> En stock ({product.stock})
                                        </span>
                                    )}
                                </div>

                                <p className="text-gray-600 leading-relaxed mb-8">
                                    Ce produit est une référence dans sa catégorie. Idéal pour les configurations
                                    exigeantes. {product.slug}
                                </p>

                                {specs && Object.keys(specs).length > 0 && (
                                    <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 mb-8">
                                        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                                            ⚙️ Caractéristiques Techniques
                                        </h3>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-8">
                                            {Object.entries(specs).map(([key, value]) => (
                                                <div key={key} className="flex justify-between border-b border-gray-200 pb-2 last:border-0 last:pb-0">
                                                    <span className="text-gray-500 capitalize text-sm">{key}</span>
                                                    <span className="font-medium text-gray-900 text-sm text-right">{value}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <button
                                disabled={isOutOfStock}
                                className="w-full bg-black text-white py-4 rounded-xl font-bold text-lg hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                            >
                                <ShoppingCart size={24} />
                                {isOutOfStock ? "Indisponible" : "Ajouter au panier"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}