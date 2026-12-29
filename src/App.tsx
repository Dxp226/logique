import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ClientMessage,
  Question,
  RoomSettings,
  RoomStateSnapshot,
  ServerMessage,
} from './game/types';
import { HomeView } from './components/HomeView';
import { HostLobbyView } from './components/HostLobbyView';
import { HostLiveView } from './components/HostLiveView';
import { PlayerView } from './components/PlayerView';
import { PodiumView } from './components/PodiumView';
import { SoloGameView } from './components/SoloGameView';
import { sound } from './utils/sound';
import { clearSession, loadSession, saveSession } from './utils/session';

type ViewMode = 'home' | 'host' | 'player' | 'solo';

function getWsUrl(): string {
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}/ws`;
}

export default function App() {
  const [view, setView] = useState<ViewMode>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return 'solo';
    return 'home';
  });

  const [initialRoomCode] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    return (params.get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
  });

  const [roomState, setRoomState] = useState<RoomStateSnapshot | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [submittedAnswer, setSubmittedAnswer] = useState<string | null>(null);
  const [joinError, setJoinError] = useState<string>('');
  const [connecting, setConnecting] = useState(false);
  const [muted, setMuted] = useState<boolean>(() => sound.isMuted());
  const [remainingSec, setRemainingSec] = useState<number>(30);

  const wsRef = useRef<WebSocket | null>(null);
  const serverOffsetRef = useRef<number>(0);
  const pendingMsgRef = useRef<ClientMessage | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const prevPhaseRef = useRef<string | null>(null);
  const prevQuestionIdRef = useRef<string | null>(null);
  const lastTickSecRef = useRef<number>(99);
  const viewRef = useRef<ViewMode>(view);
  const playerIdRef = useRef<string | null>(playerId);

  viewRef.current = view;
  playerIdRef.current = playerId;

  const sendMessage = useCallback((msg: ClientMessage) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg));
    } else {
      pendingMsgRef.current = msg;
    }
  }, []);

  const handleServerMessage = useCallback((msg: ServerMessage) => {
    if (msg.type === 'pong') {
      serverOffsetRef.current = msg.serverNow - Date.now();
      return;
    }

    if (msg.type === 'room:error') {
      setConnecting(false);
      setJoinError(msg.message);
      if (msg.code === 'NOT_FOUND') {
        clearSession();
        setView('home');
        setRoomState(null);
      }
      return;
    }

    if (msg.type === 'player:kicked') {
      clearSession();
      setRoomState(null);
      setPlayerId(null);
      setSubmittedAnswer(null);
      setJoinError(msg.message);
      setView('home');
      return;
    }

    if (msg.type === 'answer:accepted') {
      setSubmittedAnswer(msg.answer);
      sound.playLockIn();
      return;
    }

    if (msg.type === 'room:created') {
      setConnecting(false);
      setJoinError('');
      serverOffsetRef.current = msg.state.serverNow - Date.now();
      saveSession({ role: 'host', code: msg.code, hostToken: msg.hostToken });
      setRoomState(msg.state);
      setView('host');
      return;
    }

    if (msg.type === 'room:joined') {
      setConnecting(false);
      setJoinError('');
      serverOffsetRef.current = msg.state.serverNow - Date.now();
      const me = msg.state.players.find((p) => p.id === msg.playerId);
      saveSession({
        role: 'player',
        code: msg.code,
        playerId: msg.playerId,
        name: me?.name ?? '',
      });
      setPlayerId(msg.playerId);
      setRoomState(msg.state);
      setView('player');
      return;
    }

    if (msg.type === 'room:state') {
      const next = msg.state;
      serverOffsetRef.current = next.serverNow - Date.now();

      // Clear local submittedAnswer when moving to a new question
      const nextQId = next.currentQuestion?.id ?? null;
      if (nextQId && nextQId !== prevQuestionIdRef.current) {
        setSubmittedAnswer(null);
        lastTickSecRef.current = 99;
        if (next.phase === 'question') {
          sound.playQuestionStart();
        }
      }

      // Trigger reveal/finish sound cues on phase transition
      if (prevPhaseRef.current !== next.phase) {
        if (next.phase === 'reveal') {
          if (viewRef.current === 'player' && playerIdRef.current) {
            const me = next.players.find((p) => p.id === playerIdRef.current);
            if (me?.lastAnswerCorrect === true) sound.playCorrect();
            else if (me?.lastAnswerCorrect === false) sound.playWrong();
          } else {
            sound.playLockIn();
          }
        } else if (next.phase === 'finished') {
          sound.playFanfare();
        }
      }

      prevPhaseRef.current = next.phase;
      prevQuestionIdRef.current = nextQId;
      setRoomState(next);
    }
  }, []);

  const connectSocket = useCallback(() => {
    if (
      wsRef.current &&
      (wsRef.current.readyState === WebSocket.OPEN ||
        wsRef.current.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    const ws = new WebSocket(getWsUrl());
    wsRef.current = ws;

    ws.onopen = () => {
      if (pendingMsgRef.current) {
        ws.send(JSON.stringify(pendingMsgRef.current));
        pendingMsgRef.current = null;
      } else {
        // Attempt silent session restore if refreshing mid-game
        const stored = loadSession();
        if (stored && !initialRoomCode) {
          if (stored.role === 'host') {
            ws.send(
              JSON.stringify({
                type: 'room:rejoin_host',
                code: stored.code,
                hostToken: stored.hostToken,
              } satisfies ClientMessage)
            );
          } else if (stored.role === 'player' && viewRef.current !== 'solo') {
            ws.send(
              JSON.stringify({
                type: 'room:join',
                code: stored.code,
                name: stored.name,
                playerId: stored.playerId,
              } satisfies ClientMessage)
            );
          }
        }
      }
    };

    ws.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data as string) as ServerMessage;
        handleServerMessage(parsed);
      } catch {
        // ignore malformed packets
      }
    };

    ws.onclose = () => {
      wsRef.current = null;
      if (viewRef.current === 'host' || viewRef.current === 'player') {
        reconnectTimerRef.current = window.setTimeout(() => {
          connectSocket();
        }, 1200);
      }
    };
  }, [handleServerMessage, initialRoomCode]);

  // Connect socket on mount unless explicitly starting solo with ?autostart=1
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') !== '1' && !initialRoomCode) {
      const stored = loadSession();
      if (stored) {
        connectSocket();
      }
    }
    return () => {
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [connectSocket, initialRoomCode]);

  // Sync document.body.dataset.state
  useEffect(() => {
    if (view === 'home') {
      document.body.dataset.state = 'title';
    } else if (view === 'host' || view === 'player') {
      document.body.dataset.state =
        roomState?.phase === 'finished' ? 'gameover' : 'playing';
    }
  }, [view, roomState?.phase]);

  // Live synchronized countdown timer
  useEffect(() => {
    if (!roomState || roomState.phase !== 'question') return;

    if (roomState.paused && roomState.pausedRemainingMs !== null) {
      setRemainingSec(Math.max(0, roomState.pausedRemainingMs / 1000));
      return;
    }

    if (!roomState.questionEndsAt) return;

    const updateTimer = () => {
      const nowServer = Date.now() + serverOffsetRef.current;
      const rem = Math.max(0, (roomState.questionEndsAt! - nowServer) / 1000);
      setRemainingSec(rem);
      const ceilSec = Math.ceil(rem);
      if (ceilSec <= 5 && ceilSec > 0 && ceilSec < lastTickSecRef.current) {
        lastTickSecRef.current = ceilSec;
        sound.playTick(true);
      }
    };

    updateTimer();
    const handle = window.setInterval(updateTimer, 80);
    return () => window.clearInterval(handle);
  }, [roomState]);

  const handleToggleMute = () => {
    setMuted(sound.toggleMute());
  };

  const handleCreateRoom = () => {
    setJoinError('');
    setConnecting(true);
    const msg: ClientMessage = { type: 'room:create' };
    pendingMsgRef.current = msg;
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(msg));
      pendingMsgRef.current = null;
    } else {
      connectSocket();
    }
  };

  const handleJoinRoom = (code: string, name: string) => {
    setJoinError('');
    setConnecting(true);
    const msg: ClientMessage = { type: 'room:join', code, name };
    pendingMsgRef.current = msg;
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(msg));
      pendingMsgRef.current = null;
    } else {
      connectSocket();
    }
  };

  const handleLeave = () => {
    clearSession();
    setRoomState(null);
    setPlayerId(null);
    setSubmittedAnswer(null);
    setJoinError('');
    prevPhaseRef.current = null;
    prevQuestionIdRef.current = null;
    setView('home');
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  };

  const handleUpdateSettings = (settings: Partial<RoomSettings>) => {
    sendMessage({ type: 'host:update_settings', settings });
  };

  const handleAddQuestion = (question: Omit<Question, 'id' | 'isCustom'>) => {
    sendMessage({ type: 'host:add_question', question });
  };

  const handleRemoveQuestion = (questionId: string) => {
    sendMessage({ type: 'host:remove_question', questionId });
  };

  if (view === 'solo') {
    return (
      <SoloGameView
        muted={muted}
        onToggleMute={handleToggleMute}
        onExit={() => setView('home')}
      />
    );
  }

  if (view === 'host' && roomState) {
    if (roomState.phase === 'lobby') {
      return (
        <HostLobbyView
          state={roomState}
          muted={muted}
          onToggleMute={handleToggleMute}
          onUpdateSettings={handleUpdateSettings}
          onAddQuestion={handleAddQuestion}
          onRemoveQuestion={handleRemoveQuestion}
          onKickPlayer={(id) => sendMessage({ type: 'host:kick', playerId: id })}
          onStartGame={() => sendMessage({ type: 'host:start' })}
          onLeave={handleLeave}
        />
      );
    }

    if (roomState.phase === 'finished') {
      return (
        <PodiumView
          players={roomState.players}
          mode={roomState.settings.mode}
          isHost
          onReplay={() => sendMessage({ type: 'host:restart' })}
          onHome={handleLeave}
        />
      );
    }

    return (
      <HostLiveView
        state={roomState}
        remainingSec={remainingSec}
        muted={muted}
        onToggleMute={handleToggleMute}
        onPause={() => sendMessage({ type: 'host:pause' })}
        onResume={() => sendMessage({ type: 'host:resume' })}
        onReveal={() => sendMessage({ type: 'host:reveal' })}
        onNext={() => sendMessage({ type: 'host:next' })}
        onRestart={() => sendMessage({ type: 'host:restart' })}
        onLeave={handleLeave}
      />
    );
  }

  if (view === 'player' && roomState && playerId) {
    if (roomState.phase === 'finished') {
      return (
        <PodiumView
          players={roomState.players}
          mode={roomState.settings.mode}
          isHost={false}
          myPlayerId={playerId}
          onReplay={handleLeave}
          onHome={handleLeave}
        />
      );
    }

    return (
      <PlayerView
        state={roomState}
        playerId={playerId}
        remainingSec={remainingSec}
        submittedAnswer={submittedAnswer}
        muted={muted}
        onToggleMute={handleToggleMute}
        onSubmitAnswer={(answer) => sendMessage({ type: 'player:answer', answer })}
        onLeave={handleLeave}
      />
    );
  }

  return (
    <HomeView
      initialRoomCode={initialRoomCode}
      joinError={joinError}
      connecting={connecting}
      muted={muted}
      onToggleMute={handleToggleMute}
      onJoinRoom={handleJoinRoom}
      onCreateRoom={handleCreateRoom}
      onStartSolo={() => setView('solo')}
    />
  );
}
