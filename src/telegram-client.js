
import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions/index.js";

const apiId = Number(process.env.API_ID);
const apiHash = process.env.API_HASH;

if (!apiId || !apiHash) {
  throw new Error("API_ID أو API_HASH غير مضبوط");
}

export function createTelegramClient(sessionString = "") {
  const session = new StringSession(sessionString);

  return new TelegramClient(session, apiId, apiHash, {
    connectionRetries: 5,
    useWSS: false
  });
}

export async function startLogin(phoneNumber) {
  const client = createTelegramClient();

  await client.connect();

  const result = await client.sendCode(
    {
      apiId,
      apiHash
    },
    phoneNumber
  );

  return {
    client,
    phoneCodeHash: result.phoneCodeHash
  };
}
