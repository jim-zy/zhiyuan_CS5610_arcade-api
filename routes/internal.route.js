import { requireService } from '../lib/serviceAuth.js';
import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { readJson, validateStartBody, validateResultBody } from '../lib/validate.js';
import { startRoom, finishRoom } from '../db/models/rooms.model.js';
import { loadRoom } from '../lib/rooms.js';

const internalRoutes = new Hono();

internalRoutes.post('/rooms/:id/start', requireService, async (c) => {
    const body = await readJson(c);
    const { players } = validateStartBody(body);
    const room = await loadRoom(c);
    if (room.status !== 'waiting') {
        throw new HTTPException(409, { message: 'Room is not in waiting status' });
    }
    // prevent race start requests
    if(!(await startRoom(room._id, players)))throw new HTTPException(409, { message: 'Game already started' });
    
    return c.json({ message: 'Room started successfully' }, 200);
});

internalRoutes.post('/rooms/:id/result', requireService, async (c) => {
    const body = await readJson(c);
    const { winner } = validateResultBody(body);
    const room = await loadRoom(c);
    if (room.status === 'finished') return c.json({ message: 'Room is already finished' }, 200);
    if (room.status === 'waiting') {
        throw new HTTPException(409, { message: 'Room is not finished yet' });
    }
    await finishRoom(room._id, winner);
    return c.json({ message: 'Room result recorded successfully' }, 200);
});

export { internalRoutes };