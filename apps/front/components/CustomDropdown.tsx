"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";

interface CustomDropdownProps {
    label?: string;
    value: string;
    options: { label: string; value: string }[];
    onChange: (val: string) => void;
    icon?: any;
    placeholder?: string;
}

export function CustomDropdown({
    label,
    value,
    options,
    onChange,
    icon: Icon,
    placeholder = "Sélectionner..."
}: CustomDropdownProps) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: any) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const currentOption = options.find(o => o.value === value);

    return (
        <div className="relative w-full" ref={dropdownRef}>
            {label && <label className="block text-sm font-bold text-gray-700 mb-1">{label}</label>}

            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full flex items-center justify-between bg-white border px-4 py-3 rounded-xl transition-all duration-200 ${isOpen ? 'border-black ring-1 ring-black' : 'border-gray-200 hover:border-gray-400'}`}
            >
                <div className="flex items-center gap-2 text-sm font-medium text-gray-800">
                    {Icon && <Icon size={16} className="text-gray-500" />}
                    <span className={!currentOption ? "text-gray-400" : ""}>
                        {currentOption ? currentOption.label : placeholder}
                    </span>
                </div>
                <ChevronDown size={16} className={`text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-xl shadow-xl z-50 overflow-hidden max-h-60 overflow-y-auto">
                    {options.map((opt) => (
                        <button
                            key={opt.value}
                            type="button"
                            onClick={() => { onChange(opt.value); setIsOpen(false); }}
                            className="w-full text-left px-4 py-2.5 text-sm font-medium hover:bg-gray-50 flex items-center justify-between group"
                        >
                            <span className={opt.value === value ? "text-black font-bold" : "text-gray-600 group-hover:text-black"}>
                                {opt.label}
                            </span>
                            {opt.value === value && <Check size={14} className="text-black" />}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}