import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000');

let socket = null;

export const getSocket = () => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000
    });

    socket.on('connect', () => {
      console.log('[Socket.IO] Connected to real-time server with ID:', socket.id);
    });

    socket.on('connect_error', (error) => {
      console.warn('[Socket.IO] Connection error:', error.message);
    });
  }
  return socket;
};

export const joinEventRoom = (eventId) => {
  const s = getSocket();
  if (s && eventId) {
    s.emit('joinEvent', eventId);
  }
};

export const leaveEventRoom = (eventId) => {
  const s = getSocket();
  if (s && eventId) {
    s.emit('leaveEvent', eventId);
  }
};
