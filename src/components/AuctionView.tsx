import React, { useState, useEffect, useRef } from 'react';
import {
  Gavel,
  Clock,
  Coins,
  Send,
  MessageSquare,
  Sparkles,
  Shield,
  Zap,
  Gift,
  ArrowRight,
  TrendingUp,
  Award,
  Users,
  Swords,
  CheckCircle2,
  FastForward,
  Pause,
  Play,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Player, Room, RoomPlayer, BidRecord, ChatMessage } from '../types';
import { PlayerCard } from './PlayerCard';
import { MYSTERY_PLAYERS } from '../data/playersData';
import { sounds } from '../utils/audio';
import { socketService, getSocket } from '../utils/socket';
import { preloadImage } from '../utils/imagePreloader';

interface AuctionViewProps {
  room: Room;
  currentUserPlayerId: string;
  onFinishAuction: (finalUserSquad: Player[], finalOppSquad: Player[]) => void;
  onUpdateBudget: (newBudget: number) => void;
}

export const AuctionView: React.FC<AuctionViewProps> = ({
  room,
  currentUserPlayerId,
  onFinishAuction,
  onUpdateBudget,
}) => {
  const [currentRoundIndex, setCurrentRoundIndex] = useState(room.currentRound ? room.currentRound - 1 : 0);
  const [timeLeft, setTimeLeft] = useState(room.auctionTime || 30);
  const [currentBid, setCurrentBid] = useState(0);
  const [highestBidder, setHighestBidder] = useState<RoomPlayer | null>(null);
  const [bidHistory, setBidHistory] = useState<BidRecord[]>([]);
  const [mySquad, setMySquad] = useState<Player[]>([]);
  const [oppSquad, setOppSquad] = useState<Player[]>([]);
  const [userBudget, setUserBudget] = useState(room.defaultBudget || 100000000);
  const [oppBudget, setOppBudget] = useState(room.defaultBudget || 100000000);
  const [customBidAmount, setCustomBidAmount] = useState<number>(0);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(room.chatMessages || []);
  const [chatInput, setChatInput] = useState('');
  const [roundEnded, setRoundEnded] = useState(false);
  const [hasUserSkipped, setHasUserSkipped] = useState(false);
  const [showRoundRevealModal, setShowRoundRevealModal] = useState(false);
  const [revealCountdown, setRevealCountdown] = useState(5);
  const [isRevealPaused, setIsRevealPaused] = useState(false);
  const modalScrollRef = useRef<HTMLDivElement>(null);
  const [assignedFreePlayer, setAssignedFreePlayer] = useState<Player | null>(null);
  const [roundOutcome, setRoundOutcome] = useState<{
    winnerName: string;
    isUserWinner: boolean;
    cost: number;
    freeRecipientName: string;
    paidPlayer: Player;
    freePlayer: Player;
  } | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const botBiddingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const currentBidRef = useRef(0);
  const highestBidderRef = useRef<RoomPlayer | null>(null);
  const userBudgetRef = useRef(userBudget);
  const oppBudgetRef = useRef(oppBudget);
  const roundEndedRef = useRef(false);

  currentBidRef.current = currentBid;
  highestBidderRef.current = highestBidder;
  userBudgetRef.current = userBudget;
  oppBudgetRef.current = oppBudget;
  roundEndedRef.current = roundEnded;

  const activePlayer = room.auctionPool[currentRoundIndex] || room.auctionPool[0];
  const totalRounds = room.totalRounds || room.auctionPool.length;

  const me = room.players.find((p) => p.id === currentUserPlayerId) || {
    id: currentUserPlayerId,
    name: 'أنت',
    avatar: '👑',
    isHost: true,
    isReady: true,
    budget: userBudget,
    squad: [],
    wins: 0,
    losses: 0,
    points: 0,
  };

  const opponent = room.players.find((p) => p.id !== currentUserPlayerId) || {
    id: 'bot_opp',
    name: 'الخصم المنافس',
    avatar: '⚽',
    isHost: false,
    isReady: true,
    budget: oppBudget,
    squad: [],
    wins: 0,
    losses: 0,
    points: 0,
    isBot: true,
  };

  const isHost = me.isHost;
  const isOnlineRoom = !opponent.isBot;

  // Real-time socket events listener
  useEffect(() => {
    const socket = getSocket();

    const handleBidPlaced = (data: {
      currentBid: number;
      highestBidder: any;
      bidRecord: BidRecord;
    }) => {
      setCurrentBid(data.currentBid);
      setHighestBidder(data.highestBidder);
      setBidHistory((prev) => [data.bidRecord, ...prev]);
      sounds.playGavelSound();
    };

    const handleRoundEnded = (data: { room: Room; roundOutcome: any }) => {
      setRoundEnded(true);
      if (timerRef.current) clearInterval(timerRef.current);
      if (botBiddingIntervalRef.current) clearInterval(botBiddingIntervalRef.current);

      if (data.roundOutcome) {
        setRoundOutcome(data.roundOutcome);
        setAssignedFreePlayer(data.roundOutcome.freePlayer);
        setShowRoundRevealModal(true);

        const isWinner = data.roundOutcome.winnerId === currentUserPlayerId || data.roundOutcome.winnerName === me.name;
        if (isWinner) {
          sounds.playWinFanfare();
          try {
            confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
          } catch {}
          const newBudget = userBudgetRef.current - data.roundOutcome.cost;
          setUserBudget(newBudget);
          onUpdateBudget(newBudget);
          setMySquad((prev) => [...prev, data.roundOutcome.paidPlayer]);
          setOppSquad((prev) => [...prev, data.roundOutcome.freePlayer]);
        } else {
          setMySquad((prev) => [...prev, data.roundOutcome.freePlayer]);
          setOppSquad((prev) => [...prev, data.roundOutcome.paidPlayer]);
          const newOppB = Math.max(0, oppBudgetRef.current - data.roundOutcome.cost);
          setOppBudget(newOppB);
        }
      }
    };

    const handleNextRound = (updatedRoom: Room) => {
      setShowRoundRevealModal(false);
      setRoundEnded(false);
      setRoundOutcome(null);
      setCurrentRoundIndex(updatedRoom.currentRound - 1);
    };

    const handleAuctionFinished = (updatedRoom: Room) => {
      setShowRoundRevealModal(false);
      sounds.playWinFanfare();
      onFinishAuction(mySquad, oppSquad);
    };

    const handleChat = (msg: ChatMessage) => {
      setChatMessages((prev) => [...prev, msg]);
    };

    const handlePlayerSkipped = (data: { playerId: string; playerName: string; message: any }) => {
      if (data.message) {
        setChatMessages((prev) => [...prev, data.message]);
      }
      sounds.playTickSound();
    };

    socket.on('bid_placed', handleBidPlaced);
    socket.on('round_ended', handleRoundEnded);
    socket.on('next_round_started', handleNextRound);
    socket.on('auction_finished', handleAuctionFinished);
    socket.on('chat_message_received', handleChat);
    socket.on('player_skipped', handlePlayerSkipped);

    return () => {
      socket.off('bid_placed', handleBidPlaced);
      socket.off('round_ended', handleRoundEnded);
      socket.off('next_round_started', handleNextRound);
      socket.off('auction_finished', handleAuctionFinished);
      socket.off('chat_message_received', handleChat);
      socket.off('player_skipped', handlePlayerSkipped);
    };
  }, [currentUserPlayerId, mySquad, oppSquad]);

  // Initialize round
  useEffect(() => {
    if (!activePlayer) return;

    // Immediately preload this player, counterpart player and the upcoming next round player
    if (activePlayer.image) preloadImage(activePlayer.image);
    if (activePlayer.counterpartFreePlayer?.image) preloadImage(activePlayer.counterpartFreePlayer.image);
    const nextPlayer = room.auctionPool?.[currentRoundIndex + 1];
    if (nextPlayer?.image) preloadImage(nextPlayer.image);
    if (nextPlayer?.counterpartFreePlayer?.image) preloadImage(nextPlayer.counterpartFreePlayer.image);

    setCurrentBid(activePlayer.basePrice);
    setHighestBidder(null);
    setTimeLeft(room.auctionTime || 30);
    setRoundEnded(false);
    setHasUserSkipped(false);
    setShowRoundRevealModal(false);
    setRoundOutcome(null);
    setBidHistory([]);
    setCustomBidAmount(activePlayer.basePrice + 1000000);

    const counterpart = activePlayer.counterpartFreePlayer || MYSTERY_PLAYERS[activePlayer.simplifiedPosition][currentRoundIndex % (MYSTERY_PLAYERS[activePlayer.simplifiedPosition]?.length || 1)];

    const startMsg: ChatMessage = {
      id: `sys_${Date.now()}`,
      senderId: 'sys',
      senderName: 'المزاد الرسمي',
      text: `🔥 الجولة [${currentRoundIndex + 1}/${totalRounds}]: المزاد على النجم ${activePlayer.arabicName || activePlayer.name} (${activePlayer.rating} OVR - ${activePlayer.position})! الطرف المقابل ينال لاعباً مجانياً في نفس المركز (${counterpart.arabicName || counterpart.name} - €0)! ⏱️`,
      timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      isSystem: true,
    };
    setChatMessages((prev) => [...prev, startMsg]);

    // Timer countdown
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 6 && prev > 1) {
          sounds.playTickSound();
        }
        return Math.max(0, prev - 1);
      });
    }, 1000);

    // AI 1v1 Bidding engine if opponent is bot
    if (opponent.isBot) {
      startBotBidding();
      // Prompt initial proactive bot bid within 2s if player is not skipped
      const initialBotTimeout = setTimeout(() => {
        if (!roundEndedRef.current && !highestBidderRef.current) {
          triggerBotBid(activePlayer.basePrice);
        }
      }, 1600);

      return () => {
        clearTimeout(initialBotTimeout);
        if (timerRef.current) clearInterval(timerRef.current);
        if (botBiddingIntervalRef.current) clearInterval(botBiddingIntervalRef.current);
      };
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (botBiddingIntervalRef.current) clearInterval(botBiddingIntervalRef.current);
    };
  }, [currentRoundIndex]);

  // When timer hits 0
  useEffect(() => {
    if (timeLeft === 0 && !roundEnded) {
      if (timerRef.current) clearInterval(timerRef.current);
      handleRoundEnd();
    }
  }, [timeLeft, roundEnded]);

  // Trigger a bot bid with specific amount
  const triggerBotBid = (targetAmount: number) => {
    if (roundEndedRef.current || !opponent || !opponent.isBot) return;
    const botBudget = oppBudgetRef.current;
    const amountToBid = targetAmount > currentBidRef.current ? targetAmount : currentBidRef.current + (Math.random() > 0.5 ? 2000000 : 1000000);

    if (botBudget >= amountToBid) {
      setCurrentBid(amountToBid);
      setHighestBidder(opponent);
      sounds.playBidSound();

      const record: BidRecord = {
        id: `bid_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        round: currentRoundIndex + 1,
        playerId: activePlayer.id,
        playerName: activePlayer.arabicName || activePlayer.name,
        bidderId: opponent.id,
        bidderName: opponent.name,
        amount: amountToBid,
        timestamp: new Date().toLocaleTimeString('ar-EG', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
      };
      setBidHistory((prev) => [record, ...prev]);

      const botComments = [
        `المنافس ${opponent.name}: زايدت بـ €${(amountToBid / 1000000).toFixed(1)}M على ${activePlayer.arabicName || activePlayer.name}! 🔥`,
        `المنافس ${opponent.name}: اللاعب ده ضروري في تشكيلتي، €${(amountToBid / 1000000).toFixed(1)}M! ⚡`,
        `المنافس ${opponent.name}: مزايدة رسمية مني بـ €${(amountToBid / 1000000).toFixed(1)}M! 💰`,
        `المنافس ${opponent.name}: مش هسيب النجم ده يروح بالساهل! 🚀`,
      ];

      if (Math.random() < 0.6) {
        const chatMsg: ChatMessage = {
          id: `msg_${Date.now()}`,
          senderId: opponent.id,
          senderName: opponent.name,
          text: botComments[Math.floor(Math.random() * botComments.length)],
          timestamp: new Date().toLocaleTimeString('ar-EG', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        };
        setChatMessages((prev) => [...prev, chatMsg]);
      }

      if (timeLeft < 7 && timeLeft > 0) {
        setTimeLeft(8);
      }
    }
  };

  // AI 1v1 Opponent decision engine
  const startBotBidding = () => {
    if (botBiddingIntervalRef.current) clearInterval(botBiddingIntervalRef.current);
    if (!opponent || !opponent.isBot) return;

    botBiddingIntervalRef.current = setInterval(() => {
      if (roundEndedRef.current) return;
      const latestBid = currentBidRef.current;
      const currentHighest = highestBidderRef.current;

      if (currentHighest?.id !== opponent.id && timeLeft > 2) {
        const botBudget = oppBudgetRef.current;
        const maxWillingToPay = activePlayer.basePrice * (1.2 + (activePlayer.rating >= 88 ? 0.7 : 0.35));

        if (latestBid < maxWillingToPay && botBudget >= latestBid + 1000000) {
          if (Math.random() < 0.65) {
            triggerBotBid(latestBid + (Math.random() > 0.6 ? 2000000 : 1000000));
          }
        }
      }
    }, 2200);
  };

  // User places a bid
  const placeBid = (amount: number) => {
    if (amount <= currentBid) {
      alert(`يجب أن تكون المزايدة أعلى من السعر الحالي (€${(currentBid / 1000000).toFixed(1)}M)`);
      return;
    }
    if (amount > userBudget) {
      alert('عفواً، ميزانيتك المتبقية لا تكفي لهذه المزايدة!');
      return;
    }

    setHasUserSkipped(false);

    if (isOnlineRoom) {
      // Send real-time bid through socket
      socketService.placeBid(room.code, currentUserPlayerId, amount);
    } else {
      // Local state update for single-player AI mode
      setCurrentBid(amount);
      setHighestBidder(me);
      sounds.playGavelSound();

      const record: BidRecord = {
        id: `bid_${Date.now()}`,
        round: currentRoundIndex + 1,
        playerId: activePlayer.id,
        playerName: activePlayer.arabicName || activePlayer.name,
        bidderId: currentUserPlayerId,
        bidderName: me.name,
        amount: amount,
        timestamp: new Date().toLocaleTimeString('ar-EG', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
      };
      setBidHistory((prev) => [record, ...prev]);

      if (timeLeft < 7) {
        setTimeLeft(9);
      }

      // Proactive Bot reaction to user bid
      if (opponent.isBot && Math.random() < 0.75) {
        setTimeout(() => {
          if (!roundEndedRef.current && oppBudgetRef.current >= amount + 1000000) {
            triggerBotBid(amount + 1000000);
          }
        }, 1300);
      }
    }
  };

  const handleQuickBid = (increment: number) => {
    const nextAmount = currentBid + increment;
    placeBid(nextAmount);
  };

  // User skips / passes on this player
  const handleSkipPlayer = () => {
    if (roundEnded || hasUserSkipped) return;
    setHasUserSkipped(true);
    sounds.playTickSound();

    const skipMsg: ChatMessage = {
      id: `skip_${Date.now()}`,
      senderId: currentUserPlayerId,
      senderName: me.name,
      text: `⏭️ قام [${me.name}] بتخطي المزايدة على هذا اللاعب وتمرير الدور.`,
      timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
    };

    if (isOnlineRoom) {
      socketService.sendChat(room.code, skipMsg);
      socketService.skipPlayer(room.code, currentUserPlayerId);
    } else {
      setChatMessages((prev) => [...prev, skipMsg]);
      // In single player against bot: Bot claims the auctioned player immediately
      if (opponent.isBot) {
        setHighestBidder(opponent);
        // Fast forward timer to 1 second to conclude and award free player to user
        setTimeLeft(1);
      } else {
        if (timeLeft > 2) {
          setTimeLeft(2);
        }
      }
    }
  };

  // Round end logic:
  // Winner pays bid and gets the auctioned player.
  // Loser gets a FREE replacement player in that exact same position for €0.
  const handleRoundEnd = () => {
    setRoundEnded(true);
    if (botBiddingIntervalRef.current) clearInterval(botBiddingIntervalRef.current);

    const pos = activePlayer.simplifiedPosition;
    const deterministicFreePlayer = activePlayer.counterpartFreePlayer || MYSTERY_PLAYERS[pos][currentRoundIndex % (MYSTERY_PLAYERS[pos]?.length || 1)];
    setAssignedFreePlayer(deterministicFreePlayer);

    // Determine who wins the auctioned player
    // If user skipped -> Opponent definitely wins the auctioned player, user gets the free player!
    let winningPlayer: RoomPlayer;
    let isUserWinner = false;
    let winningCost = 0;

    if (hasUserSkipped) {
      // User explicitly skipped -> Opponent gets the auctioned player, User gets free player
      winningPlayer = opponent;
      isUserWinner = false;
      winningCost = highestBidder?.id === opponent.id ? currentBid : activePlayer.basePrice;
    } else if (highestBidder) {
      winningPlayer = highestBidder;
      isUserWinner = winningPlayer.id === currentUserPlayerId || winningPlayer.name === me.name;
      winningCost = currentBid;
    } else {
      // No bids placed: Opponent claims auctioned player, user gets free player
      winningPlayer = opponent;
      isUserWinner = false;
      winningCost = activePlayer.basePrice;
    }

    const loser = isUserWinner ? opponent : me;

    const outcome = {
      winnerId: winningPlayer.id,
      winnerName: winningPlayer.name,
      isUserWinner,
      cost: winningCost,
      freeRecipientId: loser.id,
      freeRecipientName: loser.name,
      paidPlayer: activePlayer,
      freePlayer: deterministicFreePlayer,
    };

    if (isOnlineRoom) {
      if (isHost) {
        socketService.endRound(room.code, outcome);
      }
    } else {
      setRoundOutcome(outcome);
      if (isUserWinner) {
        sounds.playWinFanfare();
        try {
          confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
        } catch {}

        const newBudget = Math.max(0, userBudget - winningCost);
        setUserBudget(newBudget);
        onUpdateBudget(newBudget);
        setMySquad((prev) => [...prev, activePlayer]);
        setOppSquad((prev) => [...prev, deterministicFreePlayer]);
      } else {
        // User receives the FREE player, Opponent receives the auctioned player!
        const newOppBudget = Math.max(0, oppBudget - winningCost);
        setOppBudget(newOppBudget);
        setMySquad((prev) => [...prev, deterministicFreePlayer]);
        setOppSquad((prev) => [...prev, activePlayer]);
      }
      setShowRoundRevealModal(true);
    }
  };

  // Auto-advance countdown when round reveal modal is shown
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (showRoundRevealModal) {
      setRevealCountdown(5);
      setIsRevealPaused(false);

      interval = setInterval(() => {
        setRevealCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval!);
            // Trigger next round if host or single player
            if (isHost || !isOnlineRoom) {
              proceedToNext();
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [showRoundRevealModal, isHost, isOnlineRoom]);

  // Pause / Resume countdown
  const togglePauseReveal = () => {
    setIsRevealPaused((prev) => !prev);
  };

  const scrollToTop = () => {
    if (modalScrollRef.current) {
      modalScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const scrollToBottom = () => {
    if (modalScrollRef.current) {
      modalScrollRef.current.scrollTo({ top: modalScrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  };

  // Proceed to Next Round or finish
  const proceedToNext = () => {
    setShowRoundRevealModal(false);
    setIsRevealPaused(false);
    if (isOnlineRoom) {
      socketService.nextRound(room.code);
    } else {
      if (currentRoundIndex + 1 < totalRounds) {
        sounds.playTickSound();
        setCurrentRoundIndex((prev) => prev + 1);
      } else {
        sounds.playWinFanfare();
        onFinishAuction(mySquad, oppSquad);
      }
    }
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (chatInput.trim()) {
      const msg: ChatMessage = {
        id: `usr_${Date.now()}`,
        senderId: currentUserPlayerId,
        senderName: me.name,
        text: chatInput.trim(),
        timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
      };

      if (isOnlineRoom) {
        socketService.sendChat(room.code, msg);
      } else {
        setChatMessages((prev) => [...prev, msg]);
      }
      setChatInput('');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      {/* Top Header Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl flex flex-wrap items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-black uppercase text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
              الجولة [{currentRoundIndex + 1} / {totalRounds}]
            </span>
            <span className="text-xs text-slate-400">
              • الغرفة: <strong className="text-slate-200">{room.name}</strong> ({room.code})
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-100 flex items-center gap-2">
            <span>المزاد المباشر 1 ضد 1</span>
            <Gavel className="w-6 h-6 text-amber-400" />
          </h1>
        </div>

        {/* Both Players Live Budgets */}
        <div className="flex items-center gap-3">
          {/* User Budget */}
          <div className="bg-slate-950 px-4 py-2.5 rounded-2xl border border-amber-500/30 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500 text-slate-950 font-black flex items-center justify-center text-sm">
              {me.avatar || '👑'}
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-bold leading-none">
                ميزانيتك ({me.name})
              </div>
              <div className="text-sm font-black text-amber-300 font-sans mt-0.5">
                €{(userBudget / 1000000).toFixed(1)}M
              </div>
            </div>
          </div>

          <div className="text-slate-600 font-bold text-xs">VS</div>

          {/* Opponent Budget */}
          <div className="bg-slate-950 px-4 py-2.5 rounded-2xl border border-rose-500/30 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-rose-500 text-white font-black flex items-center justify-center text-sm">
              {opponent.avatar || '⚔️'}
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-bold leading-none">
                ميزانية {opponent.name}
              </div>
              <div className="text-sm font-black text-rose-300 font-sans mt-0.5">
                €{(oppBudget / 1000000).toFixed(1)}M
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Auction Floor */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Active Player Card */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col items-center justify-center space-y-4">
          <div className="text-xs font-black uppercase tracking-wider text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>نجم المزاد في هذه الجولة</span>
          </div>

          <PlayerCard player={activePlayer} />

          <div className="text-center">
            <div className="text-xs text-slate-400 font-bold">السعر الافتتاحي الرسمي</div>
            <div className="text-lg font-black text-slate-200 font-sans">
              €{(activePlayer.basePrice / 1000000).toFixed(1)}M
            </div>
          </div>
        </div>

        {/* Center: Live Bidding Arena & Countdown */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col justify-between space-y-6">
          {/* Timer Bar */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-400" />
                <span>الوقت المتبقي للجولة</span>
              </span>
              <span
                className={`text-xl font-black font-mono ${
                  timeLeft <= 5 ? 'text-rose-500 animate-pulse' : 'text-amber-400'
                }`}
              >
                00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}
              </span>
            </div>
            <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden p-0.5 border border-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-1000 ${
                  timeLeft <= 5 ? 'bg-rose-500' : 'bg-gradient-to-r from-amber-500 to-yellow-400'
                }`}
                style={{ width: `${(timeLeft / (room.auctionTime || 30)) * 100}%` }}
              />
            </div>
          </div>

          {/* Current Highest Bid Display */}
          <div className="p-6 rounded-2xl bg-slate-950 border border-amber-500/40 text-center relative overflow-hidden shadow-inner">
            <div className="text-xs font-bold text-slate-400 mb-1">أعلى مزايدة حالية</div>
            <div className="text-4xl font-black text-amber-300 font-sans tracking-tight">
              €{(currentBid / 1000000).toFixed(1)}M
            </div>

            {highestBidder ? (
              <div className="mt-3 inline-flex items-center gap-2 bg-slate-900 px-4 py-1.5 rounded-full border border-slate-800 text-xs">
                <span>صاحب أعلى مزايدة:</span>
                <strong className="text-amber-400 font-black flex items-center gap-1">
                  <span>{highestBidder.avatar}</span>
                  <span>{highestBidder.name}</span>
                </strong>
              </div>
            ) : (
              <div className="mt-3 text-xs text-slate-500">في انتظار أول مزايدة...</div>
            )}
          </div>

          {/* Quick Bid Actions */}
          <div className="space-y-3">
            <div className="text-xs font-bold text-slate-400">مزايدة سريعة فورية:</div>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleQuickBid(1000000)}
                disabled={roundEnded || userBudget < currentBid + 1000000}
                className="py-3 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-100 font-black text-xs border border-slate-700 transition"
              >
                +€1M
              </button>
              <button
                onClick={() => handleQuickBid(2000000)}
                disabled={roundEnded || userBudget < currentBid + 2000000}
                className="py-3 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-100 font-black text-xs border border-slate-700 transition"
              >
                +€2M
              </button>
              <button
                onClick={() => handleQuickBid(5000000)}
                disabled={roundEnded || userBudget < currentBid + 5000000}
                className="py-3 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-100 font-black text-xs border border-slate-700 transition"
              >
                +€5M
              </button>
            </div>

            {/* Custom Bid Input */}
            <div className="flex gap-2 pt-2">
              <input
                type="number"
                min={currentBid + 1000000}
                step={1000000}
                value={customBidAmount || ''}
                onChange={(e) => setCustomBidAmount(Number(e.target.value))}
                placeholder={`أدخل مبلغاً أكبر من €${(currentBid / 1000000).toFixed(1)}M`}
                className="flex-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs font-sans font-bold focus:outline-none focus:border-amber-500"
              />
              <button
                onClick={() => placeBid(customBidAmount)}
                disabled={roundEnded || customBidAmount <= currentBid || customBidAmount > userBudget}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black text-xs shadow hover:scale-105 disabled:opacity-50 transition"
              >
                مزايدة 🔨
              </button>
            </div>

            {/* Skip Player / Pass Button */}
            <div className="pt-2">
              <button
                onClick={handleSkipPlayer}
                disabled={roundEnded || hasUserSkipped}
                className={`w-full py-2.5 px-4 rounded-xl font-black text-xs border flex items-center justify-center gap-2 transition ${
                  hasUserSkipped
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-300 opacity-80 cursor-not-allowed'
                    : 'bg-slate-950/80 hover:bg-slate-800 border-slate-700 text-slate-300 hover:text-rose-300 hover:border-rose-500/40 active:scale-98 shadow-sm'
                }`}
              >
                <FastForward className="w-4 h-4 text-amber-400" />
                <span>{hasUserSkipped ? 'تم تخطي اللاعب من طرفك ⏭️' : 'تخطي اللاعب / تمرير المزايدة ⏭️'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Live Chat & Bid History */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col h-[520px]">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
            <h3 className="text-sm font-black text-slate-100 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-amber-400" />
              <span>دردشة وسجل المزايدات الحية</span>
            </h3>
            <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
              مباشر ⚡
            </span>
          </div>

          {/* Stream */}
          <div className="flex-1 overflow-y-auto space-y-2 pr-1 no-scrollbar">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`p-2.5 rounded-xl text-xs leading-relaxed ${
                  msg.isSystem
                    ? 'bg-amber-500/10 border border-amber-500/20 text-amber-200 font-bold'
                    : msg.senderId === currentUserPlayerId
                    ? 'bg-amber-500/20 border border-amber-500/30 text-slate-100 ml-4'
                    : 'bg-slate-950 border border-slate-800 text-slate-200 mr-4'
                }`}
              >
                {!msg.isSystem && (
                  <div className="font-black text-amber-400 mb-0.5 flex items-center justify-between text-[11px]">
                    <span>{msg.senderName}</span>
                    <span className="text-[9px] text-slate-500 font-sans">{msg.timestamp}</span>
                  </div>
                )}
                <div>{msg.text}</div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Send Input */}
          <form onSubmit={handleSendChat} className="pt-3 border-t border-slate-800 flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="اكتب رسالتك للمنافس في المزاد..."
              className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs font-medium focus:outline-none focus:border-amber-500"
            />
            <button
              type="submit"
              className="p-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black transition"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Dual Outcome Reveal Modal (Both Cards Shown with Scroll Controls and 5s Auto Advance) */}
      {showRoundRevealModal && roundOutcome && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-slate-900 border-2 border-amber-500/60 rounded-3xl shadow-2xl text-center flex flex-col max-h-[92vh] overflow-hidden my-auto animate-in zoom-in-95">
            
            {/* Modal Sticky Header */}
            <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-950/80 backdrop-blur flex items-center justify-between gap-3">
              <div className="text-right">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black uppercase text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
                    نتائج الجولة [{currentRoundIndex + 1} / {totalRounds}]
                  </span>
                  <div className="flex items-center gap-1 text-xs font-bold text-amber-300 bg-slate-900 px-2.5 py-0.5 rounded-full border border-amber-500/30">
                    <Clock className="w-3 h-3 text-amber-400 animate-spin" />
                    <span>
                      {isRevealPaused ? 'متوقف مؤقتاً' : `الانتقال التلقائي: ${revealCountdown} ثوانٍ`}
                    </span>
                  </div>
                </div>
                <h2 className="text-lg sm:text-2xl font-black text-slate-100 mt-1">
                  {roundOutcome.isUserWinner ? '🏆 مبروك! فزت بالمزاد!' : `👏 فاز ${roundOutcome.winnerName} بالمزاد!`}
                </h2>
              </div>

              {/* Header Quick Actions: Pause + Scroll Down */}
              <div className="flex items-center gap-2">
                <button
                  onClick={togglePauseReveal}
                  title={isRevealPaused ? 'استئناف العد التنازلي' : 'إيقاف العد التنازلي مؤقتاً للتأمل بالبطاقات'}
                  className={`p-2 sm:px-3 sm:py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 border transition ${
                    isRevealPaused
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg shadow-emerald-500/20'
                      : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-slate-700'
                  }`}
                >
                  {isRevealPaused ? <Play className="w-4 h-4 fill-current" /> : <Pause className="w-4 h-4 fill-current" />}
                  <span className="hidden sm:inline">{isRevealPaused ? 'استئناف (تشغيل)' : 'إيقاف مؤقت'}</span>
                </button>

                <button
                  onClick={scrollToBottom}
                  title="النزول للأسفل"
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs transition"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Scrollable Body */}
            <div ref={modalScrollRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 scroll-smooth">
              <p className="text-xs sm:text-sm text-slate-300">
                الفائز حصل على النجم المدفوع، والطرف الآخر نال النجم البديل مجاناً (€0) في نفس المركز
              </p>

              {/* Dual Cards Comparison */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Card 1: Paid Winner Player */}
                <div className="p-3 sm:p-4 rounded-2xl bg-slate-950 border border-amber-500/40 flex flex-col items-center space-y-2">
                  <span className="text-[11px] sm:text-xs font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">
                    بطاقة الفائز المدفوعة (€{(roundOutcome.cost / 1000000).toFixed(1)}M)
                  </span>
                  <div className="transform scale-95 sm:scale-100 transition-transform">
                    <PlayerCard player={roundOutcome.paidPlayer} />
                  </div>
                  <div className="text-xs font-black text-slate-200">
                    انضم إلى تشكيلة: <strong className="text-amber-400">{roundOutcome.winnerName}</strong>
                  </div>
                </div>

                {/* Card 2: Free Replacement Player */}
                <div className="p-3 sm:p-4 rounded-2xl bg-slate-950 border border-emerald-500/40 flex flex-col items-center space-y-2">
                  <span className="text-[11px] sm:text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                    بطاقة التعويض المجانية (€0)
                  </span>
                  <div className="transform scale-95 sm:scale-100 transition-transform">
                    <PlayerCard player={roundOutcome.freePlayer} />
                  </div>
                  <div className="text-xs font-black text-slate-200">
                    انضم إلى تشكيلة: <strong className="text-emerald-400">{roundOutcome.freeRecipientName}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Sticky Footer Controls */}
            <div className="p-3 sm:p-4 border-t border-slate-800 bg-slate-950/90 backdrop-blur space-y-2.5">
              {/* Countdown Progress Bar */}
              <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-1000 ${
                    isRevealPaused ? 'bg-slate-600' : 'bg-gradient-to-r from-amber-500 to-yellow-400'
                  }`}
                  style={{ width: `${(revealCountdown / 5) * 100}%` }}
                />
              </div>

              <div className="flex items-center gap-2">
                {/* Scroll Up Button */}
                <button
                  onClick={scrollToTop}
                  title="الصعود لأعلى"
                  className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                >
                  <ChevronUp className="w-5 h-5" />
                </button>

                {/* Pause / Resume Button in footer */}
                <button
                  onClick={togglePauseReveal}
                  className={`py-3 px-4 rounded-2xl font-black text-xs border flex items-center justify-center gap-1.5 transition ${
                    isRevealPaused
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-emerald-400 shadow-md'
                      : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-slate-700'
                  }`}
                >
                  {isRevealPaused ? <Play className="w-4 h-4 fill-current" /> : <Pause className="w-4 h-4 fill-current" />}
                  <span>{isRevealPaused ? 'استئناف' : 'إيقاف مؤقت'}</span>
                </button>

                {/* Primary Proceed Button */}
                <div className="flex-1">
                  {isHost || !isOnlineRoom ? (
                    <button
                      onClick={proceedToNext}
                      className="w-full py-3 sm:py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-xs sm:text-sm shadow-lg shadow-amber-500/20 hover:scale-[1.01] active:scale-98 transition flex items-center justify-center gap-2"
                    >
                      <span>
                        {currentRoundIndex + 1 < totalRounds
                          ? `الانتقال إلى اللاعب التالي ${!isRevealPaused && revealCountdown > 0 ? `(${revealCountdown}ث)` : ''} ⚡`
                          : `اكتمل المزاد! التوجه للتشكيلات والمباراة ${!isRevealPaused && revealCountdown > 0 ? `(${revealCountdown}ث)` : ''} ⚽`}
                      </span>
                    </button>
                  ) : (
                    <div className="text-xs font-bold text-amber-300 py-3 bg-slate-900 rounded-2xl border border-slate-800 flex items-center justify-center gap-2">
                      <Clock className="w-4 h-4 animate-spin text-amber-400" />
                      <span>في انتظار إشارة المضيف أو الانتقال التلقائي ({revealCountdown}ث) ⏳</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
