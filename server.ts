import express from 'express';
import http from 'http';
import path from 'path';
import { Server as SocketIOServer, Socket } from 'socket.io';

const app = express();
const server = http.createServer(app);

// Dynamic PORT for Render/Railway/Cloud hosting (defaults to 3000)
const PORT = Number(process.env.PORT) || 3000;

// Production-ready Socket.IO server setup
const io = new SocketIOServer(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST'],
    credentials: true,
  },
  transports: ['websocket', 'polling'],
  pingTimeout: 25000,
  pingInterval: 10000,
  connectTimeout: 45000,
});

// Middleware & CORS configuration
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', process.env.CORS_ORIGIN || '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header(
    'Access-Control-Allow-Headers',
    'Origin, X-Requested-With, Content-Type, Accept, Authorization'
  );
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

app.use(express.json());

// In-memory state for active multiplayer rooms
interface ServerPlayer {
  id: string;
  socketId: string;
  name: string;
  avatar: string;
  budget: number;
  isHost: boolean;
  isReady: boolean;
  squad: any[];
  isBot?: boolean;
  wins: number;
  losses: number;
  points: number;
  coach?: any;
  tacticalCard?: any;
}

interface ServerRoom {
  id: string;
  code: string;
  name: string;
  mode: 'classic' | 'promax';
  type: 'public' | 'private';
  defaultBudget: number;
  auctionTime: number;
  players: ServerPlayer[];
  status: 'lobby' | 'auction' | 'squad' | 'match' | 'summary';
  currentRound: number;
  totalRounds: number;
  auctionPool: any[];
  currentBid: number;
  highestBidder: ServerPlayer | null;
  bidHistory: any[];
  chatMessages: any[];
  roundEnded: boolean;
  roundOutcome?: any;
}

const rooms = new Map<string, ServerRoom>();

// Helper to sanitize room for client
function getPublicRoomData(room: ServerRoom) {
  return {
    id: room.id,
    code: room.code,
    name: room.name,
    mode: room.mode,
    type: room.type,
    defaultBudget: room.defaultBudget,
    auctionTime: room.auctionTime,
    players: room.players.map((p) => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      budget: p.budget,
      isHost: p.isHost,
      isReady: p.isReady,
      squad: p.squad,
      isBot: p.isBot,
      wins: p.wins,
      losses: p.losses,
      points: p.points,
      coach: p.coach,
      selectedTacticalCard: p.tacticalCard,
    })),
    status: room.status,
    currentRound: room.currentRound,
    totalRounds: room.totalRounds,
    auctionPool: room.auctionPool,
    activePlayerIndex: room.currentRound - 1,
    currentBid: room.currentBid,
    highestBidder: room.highestBidder
      ? {
          id: room.highestBidder.id,
          name: room.highestBidder.name,
          avatar: room.highestBidder.avatar,
        }
      : null,
    bidHistory: room.bidHistory,
    chatMessages: room.chatMessages,
    roundEnded: room.roundEnded,
    roundOutcome: room.roundOutcome,
  };
}

// In-memory player image cache
const playerImageCache = new Map<string, string>();

// Clean player name to get best search query
function cleanSearchName(name: string): string {
  if (!name) return '';
  return name
    .replace(/\(.*?\)/g, '')
    .replace(/[⭐🇪🇬🇧🇷🇦🇷🇫🇷🇩🇪🇮🇹🇷🇺🇪🇸🏴󠁧󠁢󠁥󠁮󠁧󠁿🇨🇮🏴󠁧󠁢󠁷󠁬󠁳󠁿🇸🇳🇨🇭🇭🇺🇵🇹🇸🇪🇳🇬⚡]/g, '')
    .replace(/الأسطورة|القيصر|العنكبوت الأسود|القديس|البركان|السد العالي|المدفعجي|قلب الأسد|القطار السريع|الغزال الأسمر|المايسترو|الرسام|المهندس|القائد|أمير القلوب|الفيل الإيفواري|الكون|الصاروخ الويلزي|الفتى الذهبي|بديل مجاني/g, '')
    .trim();
}

async function fetchWikipediaImage(query: string, lang = 'en'): Promise<string | null> {
  try {
    const url = `https://${lang}.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      query
    )}&gsrlimit=1&prop=pageimages&pithumbsize=600&piprop=thumbnail|original&format=json`;

    const res = await fetch(url, {
      headers: {
        'User-Agent': 'FootballAuctionArena/1.0 (https://ais-football-auction.app; contact@football-auction.app)',
        Accept: 'application/json',
      },
    });

    if (!res.ok) return null;
    const data = (await res.json()) as any;
    if (!data?.query?.pages) return null;

    const pages = Object.values(data.query.pages) as any[];
    for (const page of pages) {
      if (page?.thumbnail?.source) {
        return page.thumbnail.source;
      }
      if (page?.original?.source) {
        return page.original.source;
      }
    }
    return null;
  } catch {
    return null;
  }
}

// REST API Endpoints
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', activeRooms: rooms.size });
});

// Image Proxy to eliminate 403 / 429 / Referer blocking from external CDNs (Wikimedia, etc.)
app.get('/api/image-proxy', async (req, res) => {
  const targetUrl = req.query.url as string;
  if (!targetUrl || !/^https?:\/\//i.test(targetUrl)) {
    return res.status(400).send('Invalid image URL');
  }

  try {
    const response = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        Accept: 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
        Referer: 'https://en.wikipedia.org/',
      },
    });

    if (!response.ok) {
      return res.status(response.status).send('Failed to fetch image upstream');
    }

    const contentType = response.headers.get('content-type') || 'image/jpeg';
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=604800, immutable');

    const buffer = Buffer.from(await response.arrayBuffer());
    return res.send(buffer);
  } catch (err) {
    return res.status(500).send('Error proxying image');
  }
});

// Player Image Online Search
app.get('/api/player-image', async (req, res) => {
  const name = String(req.query.name || '').trim();
  const arabicName = String(req.query.arabicName || '').trim();
  const cacheKey = (name + '_' + arabicName).toLowerCase();

  if (playerImageCache.has(cacheKey)) {
    return res.json({ success: true, imageUrl: playerImageCache.get(cacheKey), fromCache: true });
  }

  const cleanEngName = cleanSearchName(name);
  const cleanArName = cleanSearchName(arabicName);

  let imageUrl: string | null = null;

  // 1. Try English with "footballer"
  if (cleanEngName) {
    imageUrl = await fetchWikipediaImage(`${cleanEngName} footballer`, 'en');
    if (!imageUrl) {
      imageUrl = await fetchWikipediaImage(cleanEngName, 'en');
    }
  }

  // 2. Try Arabic if not found
  if (!imageUrl && cleanArName) {
    imageUrl = await fetchWikipediaImage(`${cleanArName} لاعب كرة قدم`, 'ar');
    if (!imageUrl) {
      imageUrl = await fetchWikipediaImage(cleanArName, 'ar');
    }
  }

  if (imageUrl) {
    const proxiedUrl = `/api/image-proxy?url=${encodeURIComponent(imageUrl)}`;
    playerImageCache.set(cacheKey, proxiedUrl);
    return res.json({ success: true, imageUrl: proxiedUrl, originalUrl: imageUrl });
  }

  return res.json({ success: false, imageUrl: null });
});

app.get('/api/rooms', (req, res) => {
  const publicRoomsList = Array.from(rooms.values())
    .filter((r) => r.type === 'public' && r.status === 'lobby')
    .map((r) => ({
      id: r.id,
      code: r.code,
      name: r.name,
      mode: r.mode,
      playersCount: r.players.length,
      defaultBudget: r.defaultBudget,
    }));
  res.json({ rooms: publicRoomsList });
});

app.get('/api/room/:code', (req, res) => {
  const code = (req.params.code || '').toUpperCase();
  const room = rooms.get(code);
  if (!room) {
    return res.status(404).json({ error: 'الغرفة غير موجودة' });
  }
  res.json({ room: getPublicRoomData(room) });
});

// Socket.io Real-time Event Management
io.on('connection', (socket: Socket) => {
  console.log(`[Socket Connected] ID: ${socket.id}`);

  // Create Room
  socket.on('create_room', (data: { roomConfig: any; player: any; auctionPool: any[] }, callback) => {
    const { roomConfig, player, auctionPool } = data;
    const code = (roomConfig.code || Math.random().toString(36).substring(2, 8)).toUpperCase();

    const newPlayer: ServerPlayer = {
      id: player.id || `usr_${Date.now()}`,
      socketId: socket.id,
      name: player.name || 'مضيف الغرفة',
      avatar: player.avatar || '👑',
      budget: roomConfig.budget || 100000000,
      isHost: true,
      isReady: true,
      squad: [],
      wins: player.wins || 0,
      losses: player.losses || 0,
      points: 0,
    };

    const newRoom: ServerRoom = {
      id: `room_${Date.now()}`,
      code,
      name: roomConfig.name || 'غرفة الأبطال',
      mode: roomConfig.mode || 'classic',
      type: roomConfig.type || 'public',
      defaultBudget: roomConfig.budget || 100000000,
      auctionTime: roomConfig.auctionTime || 30,
      players: [newPlayer],
      status: 'lobby',
      currentRound: 1,
      totalRounds: (auctionPool && auctionPool.length) || (roomConfig.mode === 'promax' ? 11 : 5),
      auctionPool: auctionPool || [],
      currentBid: 0,
      highestBidder: null,
      bidHistory: [],
      chatMessages: [
        {
          id: `sys_${Date.now()}`,
          senderId: 'system',
          senderName: 'نظام الساحة',
          text: `تم إنشاء الغرفة بنجاح! رمز الغرفة: [ ${code} ]. شارك الرمز مع صديقك للدخول والمواجهة الحية 1v1.`,
          timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
          isSystem: true,
        },
      ],
      roundEnded: false,
    };

    rooms.set(code, newRoom);
    socket.join(code);

    console.log(`[Room Created] Code: ${code} by ${newPlayer.name}`);

    if (callback) {
      callback({ success: true, room: getPublicRoomData(newRoom), playerId: newPlayer.id });
    }
  });

  // Join Room
  socket.on('join_room', (data: { code: string; player: any }, callback) => {
    const code = (data.code || '').trim().toUpperCase();
    const room = rooms.get(code);

    if (!room) {
      if (callback) callback({ success: false, error: 'رمز الغرفة غير صحيح أو أن الغرفة غير موجودة' });
      return;
    }

    if (room.players.length >= 2) {
      // Check if user is reconnecting
      const existing = room.players.find((p) => p.name === data.player?.name || p.id === data.player?.id);
      if (existing) {
        existing.socketId = socket.id;
        socket.join(code);
        if (callback) callback({ success: true, room: getPublicRoomData(room), playerId: existing.id });
        io.to(code).emit('room_updated', getPublicRoomData(room));
        return;
      }
      if (callback) callback({ success: false, error: 'الغرفة ممتلئة بالفعل (مواجهة 1 ضد 1 مكتملة)' });
      return;
    }

    const newPlayer: ServerPlayer = {
      id: data.player.id || `usr_${Date.now()}`,
      socketId: socket.id,
      name: data.player.name || 'المنافس',
      avatar: data.player.avatar || '⚔️',
      budget: room.defaultBudget,
      isHost: false,
      isReady: true,
      squad: [],
      wins: data.player.wins || 0,
      losses: data.player.losses || 0,
      points: 0,
    };

    room.players.push(newPlayer);
    socket.join(code);

    const joinMsg = {
      id: `sys_${Date.now()}`,
      senderId: 'system',
      senderName: 'نظام الساحة',
      text: `انضم اللاعب ${newPlayer.name} إلى الغرفة! أصبحت المواجهة جاهزة (2/2) 🔥`,
      timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
      isSystem: true,
    };
    room.chatMessages.push(joinMsg);

    console.log(`[Player Joined] ${newPlayer.name} joined room ${code}`);

    if (callback) {
      callback({ success: true, room: getPublicRoomData(room), playerId: newPlayer.id });
    }

    // Broadcast room update to all members
    io.to(code).emit('room_updated', getPublicRoomData(room));
  });

  // Add AI Opponent
  socket.on('add_ai_opponent', (data: { code: string }, callback) => {
    const code = (data.code || '').toUpperCase();
    const room = rooms.get(code);
    if (!room || room.players.length >= 2) return;

    const aiPlayer: ServerPlayer = {
      id: `bot_${Date.now()}`,
      socketId: 'bot',
      name: 'الكابتن طارق (ذكاء اصطناعي)',
      avatar: '🤖',
      budget: room.defaultBudget,
      isHost: false,
      isReady: true,
      squad: [],
      isBot: true,
      wins: 14,
      losses: 5,
      points: 0,
    };

    room.players.push(aiPlayer);
    const msg = {
      id: `sys_${Date.now()}`,
      senderId: 'system',
      senderName: 'نظام الساحة',
      text: `تمت إضافة المنافس الذكي ${aiPlayer.name}! اضغط بدء المزاد الآن.`,
      timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
      isSystem: true,
    };
    room.chatMessages.push(msg);

    io.to(code).emit('room_updated', getPublicRoomData(room));
    if (callback) callback({ success: true, room: getPublicRoomData(room) });
  });

  // Send Chat Message
  socket.on('send_chat', (data: { code: string; message: any }) => {
    const code = (data.code || '').toUpperCase();
    const room = rooms.get(code);
    if (!room) return;

    room.chatMessages.push(data.message);
    if (room.chatMessages.length > 50) room.chatMessages.shift();

    io.to(code).emit('chat_message_received', data.message);
  });

  // Start Auction
  socket.on('start_auction', (data: { code: string }) => {
    const code = (data.code || '').toUpperCase();
    const room = rooms.get(code);
    if (!room) return;

    room.status = 'auction';
    room.currentRound = 1;
    room.roundEnded = false;
    room.currentBid = (room.auctionPool[0] && room.auctionPool[0].basePrice) || 10000000;
    room.highestBidder = null;
    room.bidHistory = [];

    const startMsg = {
      id: `sys_start_${Date.now()}`,
      senderId: 'system',
      senderName: 'المزاد الرسمي',
      text: `🚀 انطلق المزاد المباشر! الجولة 1 على النجم ${room.auctionPool[0]?.arabicName || room.auctionPool[0]?.name}!`,
      timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
      isSystem: true,
    };
    room.chatMessages.push(startMsg);

    io.to(code).emit('auction_started', getPublicRoomData(room));
  });

  // Place Bid
  socket.on('place_bid', (data: { code: string; bidderId: string; amount: number }) => {
    const code = (data.code || '').toUpperCase();
    const room = rooms.get(code);
    if (!room || room.status !== 'auction' || room.roundEnded) return;

    const bidder = room.players.find((p) => p.id === data.bidderId);
    if (!bidder) return;

    if (data.amount <= room.currentBid || data.amount > bidder.budget) {
      socket.emit('bid_error', { message: 'المزايدة غير صالحة أو تتجاوز ميزانيتك' });
      return;
    }

    room.currentBid = data.amount;
    room.highestBidder = bidder;

    const record = {
      id: `bid_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      round: room.currentRound,
      playerId: room.auctionPool[room.currentRound - 1]?.id,
      playerName: room.auctionPool[room.currentRound - 1]?.arabicName || 'اللاعب',
      bidderId: bidder.id,
      bidderName: bidder.name,
      amount: data.amount,
      timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    };

    room.bidHistory.unshift(record);

    io.to(code).emit('bid_placed', {
      currentBid: data.amount,
      highestBidder: { id: bidder.id, name: bidder.name, avatar: bidder.avatar },
      bidRecord: record,
    });
  });

  // Skip Player / Pass Bidding
  socket.on('skip_player', (data: { code: string; playerId: string }) => {
    const code = (data.code || '').toUpperCase();
    const room = rooms.get(code);
    if (!room || room.status !== 'auction' || room.roundEnded) return;

    const player = room.players.find((p) => p.id === data.playerId);
    const playerName = player ? player.name : 'اللاعب';

    const skipMsg = {
      id: `sys_skip_${Date.now()}`,
      senderId: 'system',
      senderName: 'المزاد',
      text: `⏭️ [${playerName}] قرر تخطي المزايدة على هذا اللاعب وتمرير الدور.`,
      timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
      isSystem: true,
    };
    room.chatMessages.push(skipMsg);

    io.to(code).emit('player_skipped', {
      playerId: data.playerId,
      playerName,
      message: skipMsg,
    });
  });

  // End Round (Dual Reveal: Paid Card + Free Replacement Card)
  socket.on('end_round', (data: { code: string; roundOutcome: any }) => {
    const code = (data.code || '').toUpperCase();
    const room = rooms.get(code);
    if (!room || room.status !== 'auction') return;

    room.roundEnded = true;
    room.roundOutcome = data.roundOutcome;

    // Apply budget deduction and squad additions on server
    const outcome = data.roundOutcome;
    if (outcome) {
      const winner = room.players.find((p) => p.name === outcome.winnerName || p.id === outcome.winnerId);
      const freeRecipient = room.players.find((p) => p.name === outcome.freeRecipientName || p.id === outcome.freeRecipientId);

      if (winner && outcome.cost) {
        winner.budget = Math.max(0, winner.budget - outcome.cost);
        if (outcome.paidPlayer) winner.squad.push(outcome.paidPlayer);
      }
      if (freeRecipient && outcome.freePlayer) {
        freeRecipient.squad.push(outcome.freePlayer);
      }
    }

    io.to(code).emit('round_ended', {
      room: getPublicRoomData(room),
      roundOutcome: data.roundOutcome,
    });
  });

  // Advance to Next Round or Finish Auction
  socket.on('next_round', (data: { code: string }) => {
    const code = (data.code || '').toUpperCase();
    const room = rooms.get(code);
    if (!room) return;

    if (room.currentRound < room.totalRounds) {
      room.currentRound += 1;
      room.roundEnded = false;
      room.roundOutcome = null;
      const nextPlayer = room.auctionPool[room.currentRound - 1];
      room.currentBid = nextPlayer ? nextPlayer.basePrice : 10000000;
      room.highestBidder = null;

      io.to(code).emit('next_round_started', getPublicRoomData(room));
    } else {
      room.status = 'squad';
      io.to(code).emit('auction_finished', getPublicRoomData(room));
    }
  });

  // Submit Squad Tactics & Coach
  socket.on('submit_tactics', (data: { code: string; playerId: string; coach: any; tacticalCard: any }) => {
    const code = (data.code || '').toUpperCase();
    const room = rooms.get(code);
    if (!room) return;

    const player = room.players.find((p) => p.id === data.playerId);
    if (player) {
      player.coach = data.coach;
      player.tacticalCard = data.tacticalCard;
    }

    io.to(code).emit('tactics_updated', getPublicRoomData(room));
  });

  // Start Match Simulation
  socket.on('start_match', (data: { code: string }) => {
    const code = (data.code || '').toUpperCase();
    const room = rooms.get(code);
    if (!room) return;

    room.status = 'match';
    io.to(code).emit('match_started', getPublicRoomData(room));
  });

  // Disconnect Handling
  socket.on('disconnect', () => {
    console.log(`[Socket Disconnected] ID: ${socket.id}`);
  });
});

// Serve frontend with Vite middleware in dev or static in production
async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(
      express.static(distPath, {
        maxAge: '1d',
        index: false,
      })
    );
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Football Auction Arena server listening on 0.0.0.0:${PORT} (NODE_ENV: ${process.env.NODE_ENV || 'development'})`);
  });
}

start();
