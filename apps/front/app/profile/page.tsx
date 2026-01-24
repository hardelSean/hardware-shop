
'use client';

import React, { useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import { User, Mail, Save } from 'lucide-react';

const ProfilePage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchUserData = async () => {
      setIsLoading(true);
      setError('');
      const token = Cookies.get('token');
      if (!token) {
        setError('Vous n\'êtes pas authentifié.');
        setIsLoading(false);
        return;
      }

      try {
        const res = await fetch((process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080") + '/api/me', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (res.ok) {
          const data = await res.json();
          setName(data.name || '');
          setEmail(data.email || '');
        } else {
          setError('Erreur lors de la récupération de vos informations.');
        }
      } catch (err) {
        setError('Impossible de contacter le serveur.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    const token = Cookies.get('token');
    if (!token) {
      setError('Vous n\'êtes pas authentifié.');
      return;
    }

    try {
      const res = await fetch((process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080") + '/api/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ name, email }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess('Informations mises à jour avec succès !');
        setName(data.name || '');
        setEmail(data.email || '');
      } else {
        setError(data.message || 'Erreur lors de la mise à jour.');
      }
    } catch (err) {
      setError('Impossible de contacter le serveur.');
    }
  };

  const inputClass = "w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-xl text-gray-900 placeholder:text-gray-500 font-medium focus:ring-2 focus:ring-black focus:border-transparent outline-none transition shadow-sm";
  const labelClass = "block text-sm font-bold text-gray-900 mb-1.5";

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-500 font-medium">Chargement du profil...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-200 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black text-gray-900 mb-2">Mon Profil</h1>
          <p className="text-gray-600 font-medium">Mettez à jour vos informations personnelles</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && <div className="bg-red-50 text-red-700 p-4 rounded-xl text-sm font-bold mb-6 text-center border border-red-200 animate-in fade-in">{error}</div>}
          {success && <div className="bg-green-50 text-green-700 p-4 rounded-xl text-sm font-bold mb-6 text-center border border-green-200 animate-in fade-in">{success}</div>}

          <div>
            <label htmlFor="name" className={labelClass}>Nom</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" size={18} />
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="email" className={labelClass}>Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" size={18} />
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-black text-white font-bold py-4 rounded-xl hover:bg-gray-800 transition shadow-lg active:scale-95 flex items-center justify-center gap-2 mt-6 text-lg"
          >
            <Save size={20} />
            Sauvegarder
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
