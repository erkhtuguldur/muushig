import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import App from '../App.jsx';

class MockWebSocket {
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSED = 3;
  static instances = [];

  constructor(url) {
    this.url = url;
    this.readyState = MockWebSocket.CONNECTING;
    this.send = vi.fn();
    this.close = vi.fn(() => {
      this.readyState = MockWebSocket.CLOSED;
      this.onclose?.();
    });
    MockWebSocket.instances.push(this);
  }

  open() {
    this.readyState = MockWebSocket.OPEN;
    this.onopen?.();
  }

  receive(message) {
    this.onmessage?.({ data: JSON.stringify(message) });
  }

  disconnect() {
    this.readyState = MockWebSocket.CLOSED;
    this.onclose?.();
  }
}

describe('App WebSocket flow', () => {
  beforeEach(() => {
    MockWebSocket.instances = [];
    global.WebSocket = MockWebSocket;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test('connects, creates a room, and renders the lobby update', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText(/connecting to game server/i)).toBeInTheDocument();

    act(() => MockWebSocket.instances[0].open());
    await user.click(screen.getByRole('button', { name: /create a room/i }));
    await user.type(screen.getByPlaceholderText(/enter your name/i), 'Alice');
    await user.click(screen.getByRole('button', { name: /^create$/i }));

    expect(MockWebSocket.instances[0].send).toHaveBeenCalledWith(JSON.stringify({
      type: 'CREATE_ROOM',
      payload: { playerName: 'Alice' }
    }));

    act(() => MockWebSocket.instances[0].receive({
      type: 'ROOM_CREATED',
      roomId: 'room-1',
      gameState: {
        phase: 'LOBBY',
        players: [{ id: 1, name: 'Alice', index: 0 }]
      }
    }));

    expect(screen.getByText(/game lobby/i)).toBeInTheDocument();
    expect(screen.getByText(/room: room-1/i)).toBeInTheDocument();
  });

  test('sends join and game action payloads through the socket', async () => {
    const user = userEvent.setup();
    render(<App />);

    act(() => MockWebSocket.instances[0].open());
    await user.click(screen.getByRole('button', { name: /join a room/i }));
    await user.type(screen.getByPlaceholderText(/enter your name/i), 'Bob');
    await user.type(screen.getByPlaceholderText(/enter room id/i), 'room-1');
    await user.click(screen.getByRole('button', { name: /^join$/i }));

    expect(MockWebSocket.instances[0].send).toHaveBeenCalledWith(JSON.stringify({
      type: 'JOIN_ROOM',
      payload: { roomId: 'room-1', playerName: 'Bob' }
    }));

    act(() => MockWebSocket.instances[0].receive({
      type: 'STATE_UPDATE',
      gameState: {
        phase: 'BID',
        players: [
          { id: 1, name: 'Alice', index: 0, score: 0, isIn: true, hand: [] },
          { id: 2, name: 'Bob', index: 1, score: 0, isIn: true, hand: [] }
        ],
        currentPlayerIndex: 1,
        dealerIndex: 0,
        deck: [],
        table: [],
        trumpSuit: 'Hearts',
        revealedTrump: { label: 'A', suit: 'Hearts', value: 14 }
      }
    }));

    await user.click(screen.getByRole('button', { name: /bid in/i }));
    expect(MockWebSocket.instances[0].send).toHaveBeenLastCalledWith(JSON.stringify({
      type: 'GAME_ACTION',
      payload: { actionType: 'BID', data: { isIn: true } }
    }));
  });

  test('shows server errors and schedules reconnects', () => {
    vi.useFakeTimers();
    render(<App />);

    act(() => MockWebSocket.instances[0].open());
    act(() => MockWebSocket.instances[0].receive({ type: 'ERROR', message: 'Nope' }));
    expect(screen.getByText('Nope')).toBeInTheDocument();

    act(() => MockWebSocket.instances[0].disconnect());
    expect(screen.getByText(/reconnecting to game server, attempt 1/i)).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(1000));
    expect(MockWebSocket.instances).toHaveLength(2);
  });
});
