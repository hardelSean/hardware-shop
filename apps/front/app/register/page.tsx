"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import Link from "next/link";
import { ArrowLeft, Mail, User, UserPlus, Lock } from "lucide-react";

export default function RegisterPage() {
    const [formData, setFormData] = useState({ name: "", email: "", password: "" });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await fetch((process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080") + "/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            const data = await res.json();

            if (res.ok) {
                Cookies.set("token", data.token);
                window.dispatchEvent(new Event("auth-change"));
                router.push("/");
            } else {
                setError(data.message || "Erreur lors de l'inscription");
            }
        } catch (err) {
            setError("Impossible de contacter le serveur.");
        } finally {
            setLoading(false);
        }
    };

    const inputClass = "w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-xl text-gray-900 placeholder:text-gray-500 font-medium focus:ring-2 focus:ring-black focus:border-transparent outline-none transition shadow-sm";
    const labelClass = "block text-sm font-bold text-gray-900 mb-1.5";

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-200 w-full max-w-md relative">

                {/* Lien retour */}
                <Link href="/" className="absolute top-6 left-6 text-gray-500 hover:text-black transition p-2 hover:bg-gray-100 rounded-full">
                    <ArrowLeft size={24} />
                </Link>

                <div className="text-center mb-8 mt-6">
                    <h1 className="text-3xl font-black text-gray-900 mb-2">Créer un compte</h1>
                    <p className="text-gray-600 font-medium">Rejoignez la communauté Hardware Shop</p>
                </div>

                {error && (
                    <div className="bg-red-50 text-red-700 p-4 rounded-xl text-sm font-bold mb-6 text-center border border-red-200 animate-in fade-in">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Champ Nom */}
                    <div>
                        <label className={labelClass}>Votre Nom</label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" size={18} />
                            <input
                                type="text"
                                required
                                placeholder="Ex: Jean Dupont"
                                className={inputClass}
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>
                    </div>

                    {/* Champ Email */}
                    <div>
                        <label className={labelClass}>Email</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" size={18} />
                            <input
                                type="email"
                                required
                                placeholder="jean@exemple.com"
                                className={inputClass}
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>
                    </div>

                    {/* Champ Mot de passe */}
                    <div>
                        <label className={labelClass}>Mot de passe</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" size={18} />
                            <input
                                type="password"
                                required
                                placeholder="••••••••"
                                className={inputClass}
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-black text-white font-bold py-4 rounded-xl hover:bg-gray-800 transition shadow-lg active:scale-95 flex items-center justify-center gap-2 mt-6 disabled:opacity-70 disabled:cursor-not-allowed text-lg"
                    >
                        {loading ? "Inscription..." : <><UserPlus size={20} /> S'inscrire</>}
                    </button>
                </form>

                <div className="mt-8 text-center pt-6 border-t border-gray-100">
                    <p className="text-gray-600 font-medium">
                        Déjà client ?{" "}
                        <Link href="/login" className="text-black font-black hover:underline ml-1">
                            Se connecter
                        </Link>
                    </p>
                </div>

            </div>
        </div>
    );
}