"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import Link from "next/link";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        try {
            const res = await fetch((process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080") + "/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (res.ok) {
                Cookies.set("token", data.token, { expires: 1 });
                localStorage.setItem("user_role", data.role);

                window.dispatchEvent(new Event("auth-change"));

                if (data.role === "ADMIN") {
                    router.push("/admin");
                } else {
                    router.push("/");
                }
                router.refresh();
            } else {
                setError(data.message || "Erreur de connexion");
            }
        } catch (err) {
            setError("Impossible de contacter le serveur");
        }
    };

    const inputClass = "w-full border border-gray-300 p-3 rounded-lg mb-4 text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent";

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <form onSubmit={handleLogin} className="bg-white p-8 rounded-xl shadow-lg w-96 border border-gray-200">
                <h1 className="text-2xl font-bold mb-6 text-center text-gray-900">Connexion</h1>

                {error && (
                    <div className="bg-red-50 text-red-600 p-3 rounded mb-4 text-sm font-medium border border-red-200">
                        {error}
                    </div>
                )}

                <label className="block text-sm font-bold text-gray-700 mb-1">Email</label>
                <input
                    type="email"
                    placeholder="admin@shop.com"
                    className={inputClass}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />

                <label className="block text-sm font-bold text-gray-700 mb-1">Mot de passe</label>
                <input
                    type="password"
                    placeholder="••••••"
                    className={inputClass}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                <button className="w-full bg-black text-white py-3 rounded-lg font-bold hover:bg-gray-800 transition-colors mt-2">
                    Se connecter
                </button>

                <div className="mt-6 text-center pt-6 border-t border-gray-100">
                    <p className="text-sm text-gray-500">
                        Pas encore de compte ?{" "}
                        <Link href="/register" className="text-black font-bold hover:underline">
                            Créer un compte
                        </Link>
                    </p>
                </div>
            </form>
        </div>
    );
}