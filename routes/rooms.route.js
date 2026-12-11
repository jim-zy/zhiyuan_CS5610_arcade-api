import { Hono } from 'hono';
import { requireUser } from '../lib/auth.js';
import { signTicket } from '../lib/tickets.js';
import { HTTPException } from 'hono/http-exception';
import { createRoom } from '../db/models/rooms.model.js';
import { loadRoom } from '../lib/rooms.js';

const roomsRoutes = new Hono();

roomsRoutes.post('/', requireUser, async (c) => {
    const roomId = await createRoom();
    c.header('Location', `/api/rooms/${roomId}`);
    return c.json({ id: roomId }, 201);
});

roomsRoutes.get('/:id', requireUser, async (c) => {
    const room = await loadRoom(c);
    const userId = c.get('user')._id.toHexString();
    if (room.status !== 'finished' && !canEnterRoom(room, userId)) {
        throw new HTTPException(409, { message: 'You are not allowed to enter this room' });
    }
    return c.json({
        id: room._id,
        status: room.status,
        players: room.players.map((p) => ({ userId: p.userId, username: p.username })),
        winner: room.winner
    }, 200);
});

roomsRoutes.post('/:id/tickets', requireUser, async (c) => {
    const room = await loadRoom(c);
    const userId = c.get('user')._id.toHexString();
    if (!canEnterRoom(room, userId)) {
        throw new HTTPException(409, { message: 'You are not allowed to enter this room' });
    }
    const ticket = await signTicket({ userId, username: c.get('user').username, roomId: room._id });
    return c.json({ ticket }, 200);
});

function canEnterRoom(room, userId) {
    if (room.status === 'waiting') {
        return true;
    }
    if (room.status === 'playing' && room.players.some((p) => p.userId === userId)) {
        return true;
    }
    return false;
}

export { roomsRoutes };