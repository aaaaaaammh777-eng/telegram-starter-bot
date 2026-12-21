
import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions/index.js";

const apiId = Number(process.env.API_ID);
const apiHash = process.env.API_HASH;

if (!apiId || !apiHash) {
  throw new Error("إعدادات Telegram API غير مكتملة");
}

export function createTelegramClient(sessionString = "") {
  const session = new StringSession(sessionString);

  return new TelegramClient(session, apiId, apiHash, {
    connectionRetries: 5
  });
}

// بدء تسجيل الدخول برقم الهاتف
export async function startLogin(phoneNumber) {
  if (
    typeof phoneNumber !== "string" ||
    !/^\+[1-9]\d{7,14}$/.test(phoneNumber)
  ) {
    throw new Error("رقم الهاتف غير صحيح، استخدم مفتاح الدولة");
  }

  const client = createTelegramClient();

  await client.connect();

  try {
    const result = await client.sendCode(
      {
        apiId,
        apiHash
      },
      phoneNumber
    );

    return {
      client,
      phoneNumber,
      phoneCodeHash: result.phoneCodeHash
    };
  } catch (error) {
    await client.disconnect().catch(() => {});
    throw error;
  }
}

// إغلاق اتصال تسجيل الدخول
export async function closeLogin(client) {
  if (client) {
    await client.disconnect().catch(() => {});
  }
}
