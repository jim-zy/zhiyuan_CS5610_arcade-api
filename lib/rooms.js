import { HTTPException } from 'hono/http-exception';
import { findRoomById } from '../db/models/rooms.model.js';

export async function loadRoom(c) {
    const room = await findRoomById(c.req.param('id').toUpperCase());
    if (!room) {
        throw new HTTPException(404, { message: 'Room not found' });
    }
    return room;
}