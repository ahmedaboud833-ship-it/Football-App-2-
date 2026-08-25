import { io, Socket } from 'socket.io-client';
import { Room, RoomPlayer, BidRecord, ChatMessage, Player } from '../types';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    // Connect to same origin in production or custom backend URL if specified
    const backendUrl =
      (import.meta as any).env?.VITE_BACKEND_URL ||
      (typeof window !== 'undefined' ? window.location.origin : '');

    socket = io(backendUrl, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
      autoConnect: true,
    });

    socket.on('connect', () => {
      console.log('⚡ [Socket] Connected to realtime multiplayer server:', socket?.id);
    });

    socket.on('disconnect', (reason) => {
      console.log('⚠️ [Socket] Disconnected from server:', reason);
    });

    socket.on('connect_error', (error) => {
      console.warn('⚠️ [Socket] Connection error:', error.message);
    });
  }
  return socket;
}

export const socketService = {
  getSocket,

  createRoom: (
    roomConfig: any,
    player: Partial<RoomPlayer>,
    auctionPool: Player[]
  ): Promise<{ success: boolean; room?: Room; playerId?: string; error?: string }> => {
    return new Promise((resolve) => {
      const s = getSocket();
      s.emit('create_room', { roomConfig, player, auctionPool }, (response: any) => {
        resolve(response);
      });
    });
  },

  joinRoom: (
    code: string,
    player: Partial<RoomPlayer>
  ): Promise<{ success: boolean; room?: Room; playerId?: string; error?: string }> => {
    return new Promise((resolve) => {
      const s = getSocket();
      s.emit('join_room', { code, player }, (response: any) => {
        resolve(response);
      });
    });
  },

  addAiOpponent: (code: string): Promise<{ success: boolean; room?: Room }> => {
    return new Promise((resolve) => {
      const s = getSocket();
      s.emit('add_ai_opponent', { code }, (response: any) => {
        resolve(response);
      });
    });
  },

  sendChat: (code: string, message: ChatMessage) => {
    const s = getSocket();
    s.emit('send_chat', { code, message });
  },

  startAuction: (code: string) => {
    const s = getSocket();
    s.emit('start_auction', { code });
  },

  placeBid: (code: string, bidderId: string, amount: number) => {
    const s = getSocket();
    s.emit('place_bid', { code, bidderId, amount });
  },

  skipPlayer: (code: string, playerId: string) => {
    const s = getSocket();
    s.emit('skip_player', { code, playerId });
  },

  endRound: (code: string, roundOutcome: any) => {
    const s = getSocket();
    s.emit('end_round', { code, roundOutcome });
  },

  nextRound: (code: string) => {
    const s = getSocket();
    s.emit('next_round', { code });
  },

  submitTactics: (code: string, playerId: string, coach: any, tacticalCard: any) => {
    const s = getSocket();
    s.emit('submit_tactics', { code, playerId, coach, tacticalCard });
  },

  startMatch: (code: string) => {
    const s = getSocket();
    s.emit('start_match', { code });
  },
};
