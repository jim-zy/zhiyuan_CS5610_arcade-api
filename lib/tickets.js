import { sign, verify } from 'hono/jwt'

export function signTicket({ userId, username, roomId }) {
    const exp = Math.floor(Date.now() / 1000) + 30; // 30 seconds from now
    const payload = { userId, username, roomId, exp };
    return sign(payload, process.env.TICKET_SECRET);
}