import React, { useState, useEffect } from 'react';
import {
  Trophy,
  Users,
  Shield,
  Zap,
  PlusCircle,
  Play,
  RotateCcw,
  Sparkles,
  Gavel,
  CheckCircle2,
  Award,
  Crown,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  GameMode,
  Player,
  Room,
  RoomPlayer,
  Coach,
  TacticalCard,
  MatchResult,
  UserProfile,
  ChatMessage,
} from './types';
import { INITIAL_PLAYERS, MYSTERY_PLAYERS } from './data/playersData';
import { COACHES } from './data/coachesData';
import { TACTICAL_CARDS } from './data/tacticalCardsData';
import { sounds } from './utils/audio';
import { AuthManager, UserAccount } from './utils/auth';
import { socketService, getSocket } from './utils/socket';
import { preloadAllPlayersImages, preloadAuctionRounds } from './utils/imagePreloader';

// Components
import { Navbar } from './components/Navbar';
import { LandingView } from './components/LandingView';
import { CreateRoomView } from './components/CreateRoomView';
import { JoinRoomView } from './components/JoinRoomView';
import { LobbyView } from './components/LobbyView';
import { AuctionView } from './components/AuctionView';
import { SquadPitchView } from './components/SquadPitchView';
import { MatchSimulationView } from './components/MatchSimulationView';
import { LeaderboardView } from './components/LeaderboardView';
import { ProfileView } from './components/ProfileView';
import { SettingsView } from './components/SettingsView';
import { AuthModal } from './components/AuthModal';

const STORAGE_PROFILE_KEY = 'fa_user_profile_v3';

export function App() {
  // Navigation
  const [currentView, setCurrentView] = useState<
    'landing' | 'create_room' | 'join_room' | 'lobby' | 'auction' | 'squad' | 'match' | 'leaderboard' | 'profile' | 'settings'
  >('landing');

  // Authentication State
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    return AuthManager.getCurrentUser();
  });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authPromptMessage, setAuthPromptMessage] = useState<string | undefined>();

  // Audio State
  const [soundEnabled, setSoundEnabled] = useState(true);

  // User Profile
  const [profile, setProfile] = useState<UserProfile>(() => {
    if (currentUser) {
      return AuthManager.toUserProfile(currentUser);
    }
    const saved = localStorage.getItem(STORAGE_PROFILE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return {
      username: 'ضيف الساحة',
      email: 'guest@footballauction.arena',
      avatar: '⚽',
      isGuest: true,
      level: 1,
      xp: 0,
      coins: 0,
      matchesPlayed: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      trophies: 0,
      achievements: ['بداية المشوار ⚽'],
    };
  });

  // Active Game State & Socket Multiplayer
  const [room, setRoom] = useState<Room | null>(null);
  const [myPlayerId, setMyPlayerId] = useState<string>(currentUser?.id || 'usr_me');
  const [userBudget, setUserBudget] = useState<number>(currentUser?.budget || 100000000);
  const [userSquad, setUserSquad] = useState<Player[]>([]);
  const [oppSquad, setOppSquad] = useState<Player[]>([]);
  const [userCoach, setUserCoach] = useState<Coach>(COACHES[0]);
  const [userTacticalCard, setUserTacticalCard] = useState<TacticalCard>(TACTICAL_CARDS[0]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  // Socket.io Multiplayer Listeners
  useEffect(() => {
    const socket = getSocket();

    const onRoomUpdated = (updatedRoom: Room) => {
      console.log('🔄 [Socket] Room updated:', updatedRoom);
      setRoom(updatedRoom);
      if (updatedRoom.chatMessages) {
        setChatMessages(updatedRoom.chatMessages);
      }
    };

    const onChatMessage = (msg: ChatMessage) => {
      setChatMessages((prev) => [...prev, msg]);
    };

    const onAuctionStarted = (updatedRoom: Room) => {
      console.log('🚀 [Socket] Auction started for room:', updatedRoom.code);
      setRoom(updatedRoom);
      sounds.playWhistleSound();
      setCurrentView('auction');
    };

    const onAuctionFinished = (updatedRoom: Room) => {
      setRoom(updatedRoom);
      setCurrentView('squad');
    };

    const onMatchStarted = (updatedRoom: Room) => {
      setRoom(updatedRoom);
      setCurrentView('match');
    };

    socket.on('room_updated', onRoomUpdated);
    socket.on('chat_message_received', onChatMessage);
    socket.on('auction_started', onAuctionStarted);
    socket.on('auction_finished', onAuctionFinished);
    socket.on('match_started', onMatchStarted);

    return () => {
      socket.off('room_updated', onRoomUpdated);
      socket.off('chat_message_received', onChatMessage);
      socket.off('auction_started', onAuctionStarted);
      socket.off('auction_finished', onAuctionFinished);
      socket.off('match_started', onMatchStarted);
    };
  }, []);

  // Preload all player images on mount so they appear instantly
  useEffect(() => {
    preloadAllPlayersImages();
  }, []);

  // Whenever room auction pool is created or received, preload upcoming auction images immediately
  useEffect(() => {
    if (room?.auctionPool && room.auctionPool.length > 0) {
      preloadAuctionRounds(room.auctionPool);
    }
  }, [room?.auctionPool]);

  // Keep profile synchronized when user logs in or changes
  useEffect(() => {
    if (currentUser) {
      setProfile(AuthManager.toUserProfile(currentUser));
      setUserBudget(currentUser.budget || 100000000);
      setMyPlayerId(currentUser.id);
    }
  }, [currentUser]);

  // Persist Profile
  useEffect(() => {
    localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(profile));
  }, [profile]);

  // Sync sound utility
  useEffect(() => {
    sounds.setMuted(!soundEnabled);
  }, [soundEnabled]);

  // Check Auth Helper
  const requireAuth = (callback: () => void, promptMessage?: string): boolean => {
    if (!currentUser) {
      sounds.playWarningSound();
      setAuthPromptMessage(promptMessage || 'يلزم إنشاء حساب أو تسجيل الدخول لبدء المزاد والمنافسة');
      setIsAuthModalOpen(true);
      return false;
    }
    callback();
    return true;
  };

  const handleAuthSuccess = (user: UserAccount) => {
    setCurrentUser(user);
    setProfile(AuthManager.toUserProfile(user));
    setUserBudget(user.budget || 100000000);
    setMyPlayerId(user.id);
    setIsAuthModalOpen(false);
  };

  const handleLogout = () => {
    AuthManager.logout();
    setCurrentUser(null);
    setRoom(null);
    setUserSquad([]);
    setOppSquad([]);
    setCurrentView('landing');
    sounds.playTickSound();
  };

  // Generate 6-char Room Code
  const generateRoomCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  // Build Auction Pool with ZERO player duplicates across the entire match
  // Strictly starting with GK, followed by DEF, MID, FWD with rating >= 80 for paid cards
  const buildAuctionPool = (mode: GameMode): Player[] => {
    const usedIds = new Set<string>();
    const usedNames = new Set<string>();

    const markUsed = (p: Player) => {
      if (!p) return;
      usedIds.add(p.id);
      usedNames.add(p.name.toLowerCase().trim());
      if (p.arabicName) {
        usedNames.add(p.arabicName.trim());
      }
    };

    const isAvailable = (p: Player) => {
      if (!p) return false;
      if (usedIds.has(p.id)) return false;
      if (usedNames.has(p.name.toLowerCase().trim())) return false;
      if (p.arabicName && usedNames.has(p.arabicName.trim())) return false;
      return true;
    };

    // Filter paid auction players with rating >= 80 (includes retired legends and modern stars)
    const eligiblePaid = INITIAL_PLAYERS.filter((p) => p.rating >= 80);
    const shuffledPaid = [...eligiblePaid].sort(() => 0.5 - Math.random());

    const pickPaidPlayer = (pos: 'GK' | 'DEF' | 'MID' | 'FWD'): Player => {
      // 1. First priority: available eligible paid players with rating >= 80 in that exact position
      let candidates = shuffledPaid.filter((p) => p.simplifiedPosition === pos && isAvailable(p));
      
      // 2. Second priority: any available player in INITIAL_PLAYERS in that exact position
      if (candidates.length === 0) {
        candidates = INITIAL_PLAYERS.filter((p) => p.simplifiedPosition === pos && isAvailable(p));
      }
      
      // 3. Third priority: any player in INITIAL_PLAYERS in that exact position (even if reused)
      if (candidates.length === 0) {
        candidates = INITIAL_PLAYERS.filter((p) => p.simplifiedPosition === pos);
      }
      
      const chosen = candidates[0];
      markUsed(chosen);
      return chosen;
    };

    // Construct positional rounds
    const selectedPaidCards: Player[] = [];
    if (mode === 'classic') {
      // 5v5: 1 GK -> 1 DEF -> 2 MID -> 1 FWD
      selectedPaidCards.push(pickPaidPlayer('GK'));
      selectedPaidCards.push(pickPaidPlayer('DEF'));
      selectedPaidCards.push(pickPaidPlayer('MID'));
      selectedPaidCards.push(pickPaidPlayer('MID'));
      selectedPaidCards.push(pickPaidPlayer('FWD'));
    } else {
      // 11v11 pro max: 1 GK -> 4 DEF -> 4 MID -> 2 FWD
      selectedPaidCards.push(pickPaidPlayer('GK'));
      for (let i = 0; i < 4; i++) selectedPaidCards.push(pickPaidPlayer('DEF'));
      for (let i = 0; i < 4; i++) selectedPaidCards.push(pickPaidPlayer('MID'));
      for (let i = 0; i < 2; i++) selectedPaidCards.push(pickPaidPlayer('FWD'));
    }

    // Attach UNIQUE counterpart free player in the EXACT same position for each auction card
    return selectedPaidCards.map((paidCard) => {
      const pos = paidCard.simplifiedPosition;
      const mysteryCandidates = (MYSTERY_PLAYERS[pos] || []).filter(isAvailable);
      let counterpart: Player;

      if (mysteryCandidates.length > 0) {
        // Pick random from available mystery players
        const randIdx = Math.floor(Math.random() * mysteryCandidates.length);
        counterpart = mysteryCandidates[randIdx];
      } else {
        // Fallback: pick any unused player in the same position from INITIAL_PLAYERS
        const fallbackAvailable = INITIAL_PLAYERS.filter((p) => p.simplifiedPosition === pos && isAvailable(p));
        if (fallbackAvailable.length > 0) {
          counterpart = {
            ...fallbackAvailable[0],
            basePrice: 0,
            isMystery: true,
          };
        } else {
          // Guaranteed unique fallback if pool exhausted
          counterpart = {
            id: `free_${pos}_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
            name: `${paidCard.name} (بديل مجاني)`,
            arabicName: `${paidCard.arabicName || paidCard.name} (بديل مجاني)`,
            position: paidCard.position,
            simplifiedPosition: pos,
            rating: Math.max(74, paidCard.rating - 6),
            stats: { ...paidCard.stats },
            club: paidCard.club,
            nation: paidCard.nation,
            nationFlag: paidCard.nationFlag,
            image: paidCard.image,
            cardType: 'gold',
            basePrice: 0,
            isMystery: true,
          };
        }
      }

      markUsed(counterpart);

      return {
        ...paidCard,
        counterpartFreePlayer: counterpart,
      };
    });
  };

  // 1. Start Quick Game (Direct 1v1 against AI)
  const handleStartQuickGame = async (mode: GameMode = 'classic') => {
    requireAuth(async () => {
      const code = generateRoomCode();
      const auctionPool = buildAuctionPool(mode);

      const roomConfig = {
        name: mode === 'classic' ? 'مواجهة 5 ضد 5 الكلاسيكية ⚔️' : 'تحدي 11 ضد 11 برو ماكس 👑',
        code,
        mode,
        type: 'private',
        budget: 100000000,
        auctionTime: 25,
      };

      const playerConfig = {
        id: currentUser?.id || `usr_${Date.now()}`,
        name: currentUser?.username || profile.username,
        avatar: currentUser?.avatar || profile.avatar || '⚽',
        wins: currentUser?.wins || 0,
        losses: currentUser?.losses || 0,
      };

      const res = await socketService.createRoom(roomConfig, playerConfig, auctionPool);
      if (res.success && res.room) {
        setRoom(res.room);
        if (res.playerId) setMyPlayerId(res.playerId);
        setUserBudget(100000000);
        setUserSquad([]);
        setOppSquad([]);
        setChatMessages(res.room.chatMessages || []);

        // Add AI bot automatically
        await socketService.addAiOpponent(res.room.code);
        setCurrentView('lobby');
      }
    }, 'يجب إنشاء حساب أو تسجيل الدخول لبدء مواجهة المزاد 5 ضد 5');
  };

  // 2. Create Custom Multiplayer Room
  const handleCreateRoom = async (roomConfig: {
    name: string;
    mode: GameMode;
    type: 'public' | 'private';
    budget: number;
    auctionTime: number;
  }) => {
    requireAuth(async () => {
      const code = generateRoomCode();
      const auctionPool = buildAuctionPool(roomConfig.mode);

      const playerConfig = {
        id: currentUser?.id || `usr_${Date.now()}`,
        name: currentUser?.username || profile.username,
        avatar: currentUser?.avatar || profile.avatar || '👑',
        wins: currentUser?.wins || 0,
        losses: currentUser?.losses || 0,
      };

      const res = await socketService.createRoom(
        { ...roomConfig, code },
        playerConfig,
        auctionPool
      );

      if (res.success && res.room) {
        setRoom(res.room);
        if (res.playerId) setMyPlayerId(res.playerId);
        setUserBudget(roomConfig.budget);
        setUserSquad([]);
        setOppSquad([]);
        setChatMessages(res.room.chatMessages || []);
        setCurrentView('lobby');
      }
    }, 'يجب تسجيل الدخول لإنشاء غرفة مخصصة');
  };

  // 3. Join by Code (Real-time Multiplayer)
  const handleJoinByCode = async (code: string) => {
    requireAuth(async () => {
      const cleanCode = code.trim().toUpperCase();
      const playerConfig = {
        id: currentUser?.id || `usr_${Date.now()}`,
        name: currentUser?.username || profile.username,
        avatar: currentUser?.avatar || profile.avatar || '⚔️',
        wins: currentUser?.wins || 0,
        losses: currentUser?.losses || 0,
      };

      const res = await socketService.joinRoom(cleanCode, playerConfig);
      if (res.success && res.room) {
        setRoom(res.room);
        if (res.playerId) setMyPlayerId(res.playerId);
        setUserBudget(res.room.defaultBudget);
        setUserSquad([]);
        setOppSquad([]);
        setChatMessages(res.room.chatMessages || []);
        sounds.playTickSound();
        setCurrentView('lobby');
      } else {
        alert(res.error || 'تعذر الانضمام إلى الغرفة، تأكد من صحة الرمز.');
      }
    }, 'يجب تسجيل الدخول للانضمام إلى الغرفة');
  };

  // 4. Join Public Room
  const handleJoinPublicRoom = (roomName: string, mode: GameMode) => {
    requireAuth(async () => {
      const code = generateRoomCode();
      const auctionPool = buildAuctionPool(mode);
      const res = await socketService.createRoom(
        { name: roomName, mode, type: 'public', budget: 100000000, auctionTime: 25, code },
        {
          id: currentUser?.id || `usr_${Date.now()}`,
          name: currentUser?.username || profile.username,
          avatar: currentUser?.avatar || profile.avatar || '⚡',
          wins: currentUser?.wins || 0,
          losses: currentUser?.losses || 0,
        },
        auctionPool
      );
      if (res.success && res.room) {
        setRoom(res.room);
        if (res.playerId) setMyPlayerId(res.playerId);
        setUserBudget(100000000);
        setUserSquad([]);
        setOppSquad([]);
        setCurrentView('lobby');
      }
    }, 'يجب تسجيل الدخول للمشاركة في الغرف العامة');
  };

  // Lobby actions
  const handleToggleReady = () => {
    sounds.playTickSound();
  };

  const handleAddAiOpponent = async () => {
    if (!room) return;
    sounds.playTickSound();
    await socketService.addAiOpponent(room.code);
  };

  const handleStartAuction = () => {
    if (!room) return;
    sounds.playWhistleSound();
    socketService.startAuction(room.code);
  };

  const handleSendMessage = (text: string) => {
    if (!text.trim() || !room) return;
    sounds.playTickSound();
    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      senderId: myPlayerId,
      senderName: currentUser?.username || profile.username,
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
    };
    socketService.sendChat(room.code, newMsg);
  };

  // When auction completes
  const handleFinishAuction = (finalUserSquad: Player[], finalOppSquad: Player[]) => {
    const reqCount = room?.mode === 'promax' ? 11 : 5;
    const userSquadToUse =
      finalUserSquad.length > 0
        ? finalUserSquad
        : INITIAL_PLAYERS.slice(0, reqCount);

    const oppSquadToUse =
      finalOppSquad.length > 0
        ? finalOppSquad
        : INITIAL_PLAYERS.slice(reqCount, reqCount * 2);

    setUserSquad(userSquadToUse);
    setOppSquad(oppSquadToUse);
    setCurrentView('squad');
  };

  // Proceed to match from squad pitch
  const handleGoToMatch = (coach: Coach, tacticalCard: TacticalCard) => {
    setUserCoach(coach);
    setUserTacticalCard(tacticalCard);
    if (room) {
      socketService.submitTactics(room.code, myPlayerId, coach, tacticalCard);
      socketService.startMatch(room.code);
    }
    setCurrentView('match');
  };

  // When match simulation finishes
  const handleMatchComplete = (result: MatchResult) => {
    const isWin = result.winner === 'user';
    const isDraw = result.winner === 'draw';

    // Update currentUser in Auth storage
    if (currentUser) {
      const updatedUser = AuthManager.updateUserProfile({
        matchesPlayed: (currentUser.matchesPlayed || 0) + 1,
        wins: isWin ? (currentUser.wins || 0) + 1 : currentUser.wins,
        draws: isDraw ? (currentUser.draws || 0) + 1 : currentUser.draws,
        losses: !isWin && !isDraw ? (currentUser.losses || 0) + 1 : currentUser.losses,
        xp: (currentUser.xp || 0) + result.xpEarned,
        coins: (currentUser.coins || 0) + result.coinsEarned,
        trophies: isWin ? (currentUser.trophies || 0) + 1 : currentUser.trophies,
      });
      if (updatedUser) {
        setCurrentUser(updatedUser);
      }
    }

    setProfile((prev) => {
      return {
        ...prev,
        matchesPlayed: prev.matchesPlayed + 1,
        wins: isWin ? prev.wins + 1 : prev.wins,
        draws: isDraw ? prev.draws + 1 : prev.draws,
        losses: !isWin && !isDraw ? prev.losses + 1 : prev.losses,
        xp: prev.xp + result.xpEarned,
        coins: prev.coins + result.coinsEarned,
        trophies: isWin ? prev.trophies + 1 : prev.trophies,
      };
    });
  };

  // Reset Data
  const handleResetData = () => {
    localStorage.removeItem(STORAGE_PROFILE_KEY);
    AuthManager.logout();
    setCurrentUser(null);
    setUserBudget(100000000);
    setUserSquad([]);
    setOppSquad([]);
    setRoom(null);
    setProfile({
      username: 'ضيف الساحة',
      email: 'guest@footballauction.arena',
      avatar: '⚽',
      isGuest: true,
      level: 1,
      xp: 0,
      coins: 0,
      matchesPlayed: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      trophies: 0,
      achievements: [],
    });
    setCurrentView('landing');
  };

  const oppPlayer = room?.players.find((p) => p.id !== myPlayerId);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-['Tajawal',sans-serif] selection:bg-amber-500 selection:text-slate-950">
      {/* Top Navigation */}
      <Navbar
        currentView={currentView}
        setCurrentView={(view) => {
          if (['create_room', 'join_room', 'squad', 'match', 'profile'].includes(view)) {
            requireAuth(() => setCurrentView(view));
          } else {
            setCurrentView(view);
          }
        }}
        userBudget={userBudget}
        userCoins={currentUser?.coins ?? profile.coins}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        activeRoomCode={room?.code}
        hasActiveAuction={!!room && room.status === 'auction'}
        currentUser={currentUser}
        onOpenAuthModal={() => {
          setAuthPromptMessage(undefined);
          setIsAuthModalOpen(true);
        }}
        onLogout={handleLogout}
      />

      {/* Main View Router */}
      <main className="flex-1">
        {currentView === 'landing' && (
          <LandingView
            currentUser={currentUser}
            onStartQuickGame={handleStartQuickGame}
            onCreateRoomClick={() => requireAuth(() => setCurrentView('create_room'))}
            onJoinRoomClick={() => requireAuth(() => setCurrentView('join_room'))}
            onExploreSquad={() => requireAuth(() => setCurrentView('squad'))}
            onOpenAuthModal={() => {
              setAuthPromptMessage(undefined);
              setIsAuthModalOpen(true);
            }}
          />
        )}

        {currentView === 'create_room' && (
          <CreateRoomView
            onRoomCreated={handleCreateRoom}
            onCancel={() => setCurrentView('landing')}
          />
        )}

        {currentView === 'join_room' && (
          <JoinRoomView
            onJoinByCode={handleJoinByCode}
            onJoinPublicRoom={handleJoinPublicRoom}
            onCancel={() => setCurrentView('landing')}
          />
        )}

        {currentView === 'lobby' && room && (
          <LobbyView
            room={room}
            currentUserPlayerId={myPlayerId}
            onToggleReady={handleToggleReady}
            onStartAuction={handleStartAuction}
            onSendMessage={handleSendMessage}
            chatMessages={chatMessages}
            onAddAiOpponent={handleAddAiOpponent}
          />
        )}

        {currentView === 'auction' && room && (
          <AuctionView
            room={room}
            currentUserPlayerId={myPlayerId}
            onFinishAuction={handleFinishAuction}
            onUpdateBudget={(b) => setUserBudget(b)}
          />
        )}

        {currentView === 'squad' && (
          <SquadPitchView
            userSquad={
              userSquad.length > 0
                ? userSquad
                : INITIAL_PLAYERS.slice(0, room?.mode === 'promax' ? 11 : 5)
            }
            oppSquad={
              oppSquad.length > 0
                ? oppSquad
                : INITIAL_PLAYERS.slice(room?.mode === 'promax' ? 11 : 5, (room?.mode === 'promax' ? 11 : 5) * 2)
            }
            oppName={oppPlayer?.name || 'الخصم المنافس'}
            mode={room?.mode || 'classic'}
            onGoToMatch={handleGoToMatch}
          />
        )}

        {currentView === 'match' && (
          <MatchSimulationView
            userSquad={
              userSquad.length > 0
                ? userSquad
                : INITIAL_PLAYERS.slice(0, room?.mode === 'promax' ? 11 : 5)
            }
            oppSquad={
              oppSquad.length > 0
                ? oppSquad
                : INITIAL_PLAYERS.slice(room?.mode === 'promax' ? 11 : 5, (room?.mode === 'promax' ? 11 : 5) * 2)
            }
            oppName={oppPlayer?.name || 'الخصم المنافس'}
            userCoach={userCoach}
            userTacticalCard={userTacticalCard}
            onMatchComplete={handleMatchComplete}
            onPlayAgain={() => handleStartQuickGame(room?.mode || 'classic')}
          />
        )}

        {currentView === 'leaderboard' && <LeaderboardView />}

        {currentView === 'profile' && (
          <ProfileView
            profile={profile}
            currentUser={currentUser}
            onUpdateProfile={(updated) => setProfile((prev) => ({ ...prev, ...updated }))}
            onLogout={handleLogout}
            onOpenAuthModal={() => setIsAuthModalOpen(true)}
          />
        )}

        {currentView === 'settings' && (
          <SettingsView
            soundEnabled={soundEnabled}
            setSoundEnabled={setSoundEnabled}
            onResetData={handleResetData}
          />
        )}
      </main>

      {/* Global Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
        promptMessage={authPromptMessage}
      />
    </div>
  );
}
export default App;
