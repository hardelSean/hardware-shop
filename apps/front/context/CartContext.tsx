"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import type { Product } from "@repo/types";

export interface CartItem extends Product {
    quantity: number;
}

interface CartContextType {
    items: CartItem[];
    addToCart: (product: Product, maxStock: number) => void;
    removeFromCart: (productId: number) => void;
    clearCart: () => void;
    cartTotal: number;
    cartCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<CartItem[]>([]);

    useEffect(() => {
        const savedCart = localStorage.getItem("hardware-cart");
        if (savedCart) {
            setItems(JSON.parse(savedCart));
        }
    }, []);

    useEffect(() => {
        localStorage.setItem("hardware-cart", JSON.stringify(items));
    }, [items]);

    const addToCart = (product: Product, maxStock: number) => {
        if (!product.id) return;

        setItems((prev) => {
            const existing = prev.find((item) => item.id === product.id);

            if (existing) {
                if (existing.quantity >= maxStock) {
                    alert(`Stock insuffisant ! Vous avez déjà pris les ${maxStock} derniers exemplaires.`);
                    return prev;
                }

                return prev.map((item) =>
                    item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
                );
            }

            if (maxStock < 1) {
                alert("Ce produit est en rupture de stock.");
                return prev;
            }

            return [...prev, { ...product, quantity: 1 }];
        });
    };

    const removeFromCart = (productId: number) => {
        setItems((prev) => prev.filter((item) => item.id !== productId));
    };

    const clearCart = () => {
        setItems([]);
    };

    const cartTotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);

    return (
        <CartContext.Provider value={{ items, addToCart, removeFromCart, clearCart, cartTotal, cartCount }}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error("useCart must be used within a CartProvider");
    }
    return context;
}