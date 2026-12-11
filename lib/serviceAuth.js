import { HTTPException } from "hono/http-exception";

export async function requireService(c, next) {
    if (c.req.header('X-Service-Secret') !== process.env.SERVICE_SECRET) {
        throw new HTTPException(401, { message: 'Unauthorized' });
    }
    await next();
}