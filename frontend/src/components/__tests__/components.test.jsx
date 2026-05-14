import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, test, vi } from 'vitest';
import Card from '../Card.jsx';
import HomeScreen from '../HomeScreen.jsx';
import Lobby from '../Lobby.jsx';
import LoadingScreen from '../LoadingScreen.jsx';

describe('core components', () => {
  test('HomeScreen trims create and join submissions', async () => {
    const user = userEvent.setup();
    const onCreateRoom = vi.fn();
    const onJoinRoom = vi.fn();

    render(<HomeScreen onCreateRoom={onCreateRoom} onJoinRoom={onJoinRoom} />);

    await user.click(screen.getByRole('button', { name: /create a room/i }));
    await user.type(screen.getByPlaceholderText(/enter your name/i), '  Alice  ');
    await user.click(screen.getByRole('button', { name: /^create$/i }));
    expect(onCreateRoom).toHaveBeenCalledWith('Alice');

    await user.click(screen.getByRole('button', { name: /back/i }));
    await user.click(screen.getByRole('button', { name: /join a room/i }));
    await user.clear(screen.getByPlaceholderText(/enter your name/i));
    await user.type(screen.getByPlaceholderText(/enter your name/i), '  Bob  ');
    await user.type(screen.getByPlaceholderText(/enter room id/i), '  room-1  ');
    await user.click(screen.getByRole('button', { name: /^join$/i }));
    expect(onJoinRoom).toHaveBeenCalledWith('Bob', 'room-1');
  });

  test('Lobby gates start controls by host and player count', async () => {
    const user = userEvent.setup();
    const onStartGame = vi.fn();
    const onLeaveRoom = vi.fn();
    const gameState = {
      players: [{ id: 1, name: 'Alice', index: 0 }]
    };

    const { rerender } = render(
      <Lobby
        gameState={gameState}
        roomId="abc123"
        playerName="Alice"
        onStartGame={onStartGame}
        onLeaveRoom={onLeaveRoom}
      />
    );

    expect(screen.getByRole('button', { name: /start game/i })).toBeDisabled();
    expect(screen.getByText(/need at least 2 players/i)).toBeInTheDocument();

    rerender(
      <Lobby
        gameState={{ players: [...gameState.players, { id: 2, name: 'Bob', index: 1 }] }}
        roomId="abc123"
        playerName="Bob"
        onStartGame={onStartGame}
        onLeaveRoom={onLeaveRoom}
      />
    );

    expect(screen.queryByRole('button', { name: /start game/i })).not.toBeInTheDocument();
    expect(screen.getByText(/waiting for the host/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /leave room/i }));
    expect(onLeaveRoom).toHaveBeenCalled();
  });

  test('LoadingScreen shows retry only after repeated reconnect attempts', () => {
    const onRetry = vi.fn();
    const { rerender } = render(<LoadingScreen status="reconnecting" attempt={1} onRetry={onRetry} />);

    expect(screen.getByText(/attempt 1/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /retry now/i })).not.toBeInTheDocument();

    rerender(<LoadingScreen status="reconnecting" attempt={2} onRetry={onRetry} />);
    expect(screen.getByRole('button', { name: /retry now/i })).toBeInTheDocument();
  });

  test('Card renders labels and supports keyboard activation', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(<Card card={{ label: 'A', suit: 'Hearts', value: 14 }} onClick={onClick} />);

    const card = screen.getByRole('button', { name: /a of hearts/i });
    expect(card).toHaveClass('redSuit');
    card.focus();
    await user.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalled();
  });
});
