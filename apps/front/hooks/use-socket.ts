"use client";
import { useEffect, useState } from 'react';

export function useSocket() {
  const [lastMessage, setLastMessage] = useState<any>(null);

  useEffect(() => {
    // Connexion au port 8080 (Ton Back)
    const ws = new WebSocket('ws://localhost:8080');

    ws.onopen = () => {
      console.log('🟢 Connecté au WebSocket');
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setLastMessage(data);
      } catch (e) {
        console.error("Erreur lecture message WS", e);
      }
    };

    return () => {
      ws.close();
    };
  }, []);

  return lastMessage;
}