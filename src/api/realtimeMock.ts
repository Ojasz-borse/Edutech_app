// Simulated Catalyst AppSail (Node.js + Socket.io) Real-Time Room Client
// Supports live state broadcasts and the 45-second disconnect/reconnect grace window.

export type SocketConnectionState = 'CONNECTED' | 'RECONNECTING' | 'DISCONNECTED';

export interface LiveMatchState {
  sessionId: string;
  connectionState: SocketConnectionState;
  reconnectSecondsLeft: number;
  scoreA: number;
  scoreB: number;
  lastEvent: string;
  onlinePlayers: number;
}

type Listener = (state: LiveMatchState) => void;

class AppSailRealtimeMock {
  private listeners = new Map<string, Set<Listener>>();
  private states = new Map<string, LiveMatchState>();
  private timers = new Map<string, ReturnType<typeof setInterval>>();

  joinRoom(sessionId: string, initialA = 0, initialB = 0) {
    if (!this.states.has(sessionId)) {
      this.states.set(sessionId, {
        sessionId,
        connectionState: 'CONNECTED',
        reconnectSecondsLeft: 45,
        scoreA: initialA,
        scoreB: initialB,
        lastEvent: 'Connected to AppSail WebSocket room',
        onlinePlayers: 2,
      });
    }
    this.emit(sessionId);
  }

  subscribe(sessionId: string, cb: Listener): () => void {
    const set = this.listeners.get(sessionId) ?? new Set();
    set.add(cb);
    this.listeners.set(sessionId, set);
    const cur = this.states.get(sessionId);
    if (cur) cb(cur);
    return () => {
      set.delete(cb);
    };
  }

  pushScore(sessionId: string, side: 'A' | 'B', delta: number, label: string) {
    const st = this.states.get(sessionId);
    if (!st) return;
    if (side === 'A') st.scoreA += delta;
    else st.scoreB += delta;
    st.lastEvent = label;
    this.emit(sessionId);
  }

  simulateDisconnect(sessionId: string) {
    const st = this.states.get(sessionId);
    if (!st) return;
    st.connectionState = 'RECONNECTING';
    st.reconnectSecondsLeft = 45;
    st.lastEvent = 'Socket dropped — 45s AppSail grace window active';
    this.emit(sessionId);

    const existing = this.timers.get(sessionId);
    if (existing) clearInterval(existing);

    const interval = setInterval(() => {
      const cur = this.states.get(sessionId);
      if (!cur || cur.connectionState !== 'RECONNECTING') {
        clearInterval(interval);
        return;
      }
      cur.reconnectSecondsLeft -= 1;
      if (cur.reconnectSecondsLeft <= 0) {
        cur.connectionState = 'DISCONNECTED';
        cur.lastEvent = 'Grace window expired';
        clearInterval(interval);
      }
      this.emit(sessionId);
    }, 1000);
    this.timers.set(sessionId, interval);
  }

  reconnect(sessionId: string) {
    const existing = this.timers.get(sessionId);
    if (existing) clearInterval(existing);
    const st = this.states.get(sessionId);
    if (!st) return;
    st.connectionState = 'CONNECTED';
    st.reconnectSecondsLeft = 45;
    st.lastEvent = 'Reconnected to AppSail room seamlessly';
    this.emit(sessionId);
  }

  private emit(sessionId: string) {
    const st = this.states.get(sessionId);
    if (!st) return;
    const set = this.listeners.get(sessionId);
    if (!set) return;
    set.forEach((cb) => cb({ ...st }));
  }
}

export const realtimeMock = new AppSailRealtimeMock();
