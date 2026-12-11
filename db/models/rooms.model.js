import { db } from "../db.js";

const rooms = db.collection("rooms");

const RETRY_LIMIT = 5;

export async function createRoom() {
    let retryCount = 0;
    while (retryCount < RETRY_LIMIT) {
        try {
            const result = await rooms.insertOne({
                _id: generateRoomCode(),
                status: "waiting",
                players: [],
                winner: null,
                createdAt: new Date(),
                finishedAt: null
            });
            return result.insertedId;
        } catch (error) {
            if (error.code === 11000) {
                retryCount++;
                continue;
            }
            throw error;
        }
    }
    throw new Error(`Failed to create a unique room code after ${RETRY_LIMIT} attempts`);
}

function generateRoomCode() {
    const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "";
    for (let i = 0; i < 6; i++) {
        const randomIndex = Math.floor(Math.random() * characters.length);
        code += characters[randomIndex];
    }
    return code;
}

export async function findRoomById(code) {
    return await rooms.findOne({ _id: code });
}

export async function startRoom(code, players) {
    const filter = { _id: code, status: "waiting" };
    const update = {
        $set: {
            status: "playing",
            players: players,
            startedAt: new Date()
        }
    };
    const result = await rooms.updateOne(filter, update);
    return result.matchedCount > 0;
}

export async function finishRoom(code, winner) {
    const filter = { _id: code, status: "playing" };
    const update = {
        $set: {
            status: "finished",
            winner: winner,
            finishedAt: new Date()
        }
    };
    const result = await rooms.updateOne(filter, update);
    return result.matchedCount > 0;
}
