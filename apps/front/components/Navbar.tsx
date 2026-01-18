"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import { LogOut, ShoppingBag, User, Shield, Package } from "lucide-react";
import { useCart } from "../context/CartContext";

export function Navbar() {
    const router = useRouter();
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [role, setRole] = useState<string | null>(null);
    const { cartCount } = useCart();

    const checkAuth = () => {
        const token = Cookies.get("token");
        const storedRole = localStorage.getItem("user_role");
        setIsLoggedIn(!!token);
        setRole(storedRole);
    };

    useEffect(() => {
        checkAuth();
        window.addEventListener("auth-change", checkAuth);
        return () => {
            window.removeEventListener("auth-change", checkAuth);
        };
    }, []);

    const handleLogout = () => {
        Cookies.remove("token");
        localStorage.removeItem("user_role");

        setIsLoggedIn(false);
        setRole(null);

        router.push("/login");
        router.refresh();
    };

    return (
        <nav className="bg-black text-white py-4 px-6 border-b border-gray-800 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto flex justify-between items-center">

                <Link href="/" className="text-xl font-bold flex items-center gap-2 hover:text-gray-300 transition">
                    <div className="w-8 h-8 bg-white text-black rounded flex items-center justify-center font-black">H</div>
                    Hardware Shop
                </Link>

                <div className="flex items-center gap-6">

                    {isLoggedIn ? (
                        <>
                            {role === "ADMIN" && (
                                <Link
                                    href="/admin"
                                    className="flex items-center gap-2 text-sm font-medium bg-white text-black px-3 py-1.5 rounded hover:bg-gray-200 transition"
                                >
                                    <Shield size={16} />
                                    Admin
                                </Link>
                            )}

                            <Link
                                href="/orders"
                                className="flex items-center gap-2 text-sm font-medium text-gray-300 hover:text-white transition"
                            >
                                <Package size={18} />
                                <span className="hidden sm:inline">Mes Commandes</span>
                            </Link>

                            <div className="h-4 w-px bg-gray-700 mx-1 hidden sm:block"></div>

                            <Link href="/profile" className="flex items-center gap-2 text-gray-300 hover:text-white transition">
                                <User size={18} />
                                <span className="text-sm hidden sm:inline">Profil</span>
                            </Link>

                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300 transition border border-red-900 px-3 py-1.5 rounded hover:bg-red-900/20"
                                title="Déconnexion"
                            >
                                <LogOut size={16} />
                            </button>
                        </>
                    ) : (
                        <Link
                            href="/login"
                            className="text-sm font-bold bg-white text-black px-4 py-2 rounded hover:bg-gray-200 transition"
                        >
                            Se connecter
                        </Link>
                    )}

                    <Link href="/cart" className="relative p-2 hover:bg-gray-800 rounded-full transition text-gray-300 hover:text-white">
                        <ShoppingBag size={20} />
                        {cartCount > 0 && (
                            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center rounded-full px-1 border border-black">
                                {cartCount}
                            </span>
                        )}
                    </Link>
                </div>
            </div>
        </nav>
    );
}