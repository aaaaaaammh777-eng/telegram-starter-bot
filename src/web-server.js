
import http from "node:http";
import { verifyTelegramWebApp } from "./telegram-auth.js";
import { addUser } from "./database.js";
import { handleLoginApi } from "./login-api.js";

function sendJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });

  res.end(JSON.stringify(data));
}

async function readBody(req) {
  let body = "";

  for await (const chunk of req) {
    body += chunk;

    if (body.length > 16000) {
      throw new Error("Request too large");
    }
  }

  return JSON.parse(body);
}

export function startWebServer() {
  const server = http.createServer(async (req, res) => {
    try {
      if (req.method === "GET" && req.url === "/api/health") {
        return sendJson(res, 200, {
          success: true,
          service: "DAHAR BOT"
        });
      }

      if (req.method === "POST" && req.url === "/api/auth") {
        const body = await readBody(req);
        const user = verifyTelegramWebApp(body.initData);

        await addUser(user.id);

        return sendJson(res, 200, {
          success: true,
          user: {
            id: user.id,
            firstName: user.firstName,
            username: user.username
          }
        });
      }

      if (req.url.startsWith("/api/")) {
        if (req.method !== "POST") {
          return sendJson(res, 405, {
            success: false,
            message: "طريقة الطلب غير مسموحة"
          });
        }

        const initData = req.headers["x-telegram-init-data"];

        const user = verifyTelegramWebApp(initData);

        await addUser(user.id);

        const handled = await handleLoginApi(req, res, user);

        if (handled) return;

        return sendJson(res, 404, {
          success: false,
          message: "الخدمة غير موجودة"
        });
      }

      if (req.method !== "GET" || req.url !== "/") {
        return sendJson(res, 404, {
          success: false,
          message: "الصفحة غير موجودة"
        });
      }

      res.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store"
      });

      res.end(`<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script src="https://telegram.org/js/telegram-web-app.js"></script>
<title>DAHAR BOT</title>
<style>
* { box-sizing: border-box; }

body {
  margin: 0;
  min-height: 100vh;
  padding: 25px 16px;
  background: #07040f;
  color: white;
  font-family: Arial, sans-serif;
  text-align: center;
}

.background {
  position: fixed;
  inset: 0;
  z-index: -2;
  background:
    radial-gradient(ellipse at 50% 40%, #35105d 0%, transparent 55%),
    linear-gradient(145deg, #05030b, #12071f, #05030b);
  animation: move 8s ease-in-out infinite alternate;
}

@keyframes move {
  from { filter: brightness(.65); }
  to { filter: brightness(1.3); }
}

.logo {
  margin-top: 45px;
  color: #d8a5ff;
  font-size: 34px;
  font-weight: bold;
  letter-spacing: 3px;
  text-shadow: 0 0 20px #a855f7;
}

.subtitle {
  color: #c9b4dc;
  line-height: 1.8;
}

.login-card {
  margin: 45px auto 25px;
  max-width: 420px;
  padding: 28px 20px;
  background: rgba(25, 15, 43, .9);
  border: 1px solid #8735c8;
  border-radius: 22px;
  box-shadow: 0 0 30px #8e2ddc33;
}

.login-card h2 { color: #d8a5ff; }

.login-card p {
  color: #b8a9c8;
  line-height: 1.9;
}

button {
  width: 100%;
  border: 1px solid #bd83ff;
  border-radius: 13px;
  padding: 16px;
  color: white;
  font-size: 16px;
  font-weight: bold;
  background: linear-gradient(100deg, #55118c, #922be0, #55118c);
}

.note {
  color: #887b9b;
  font-size: 12px;
  line-height: 1.8;
  margin-top: 25px;
}

#status {
  min-height: 24px;
  color: #d8a5ff;
  margin-top: 16px;
}
</style>
</head>
<body>
<div class="background"></div>

<div class="logo">♛ DAHAR BOT</div>

<p class="subtitle">
منصتك الذكية لخدمات تيليجرام
<br>
أهلاً بك في عالم دهار
</p>

<div class="login-card">
  <h2>ربط حسابي</h2>
  <p>سجّل دخولك عبر Telegram للوصول إلى خدمات DAHAR BOT.</p>

  <button id="loginButton" onclick="startLink()">
    ♛ دخول إلى DAHAR BOT
  </button>

  <p id="status"></p>
</div>

<p class="note">DAHAR BOT © جميع الحقوق محفوظة</p>

<script>
const app = window.Telegram.WebApp;
app.ready();
app.expand();

async function startLink() {
  const button = document.getElementById("loginButton");
  const status = document.getElementById("status");

  if (!app.initData) {
    status.textContent = "افتح التطبيق من داخل Telegram أولاً.";
    return;
  }

  button.disabled = true;
  status.textContent = "جارٍ التحقق من هويتك...";

  try {
    const response = await fetch("/api/auth", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        initData: app.initData
      })
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "فشل التحقق");
    }

    status.textContent =
      "أهلاً بك " + result.user.firstName +
      "، تم التحقق من هويتك بنجاح.";

  } catch (error) {
    status.textContent = error.message;
  } finally {
    button.disabled = false;
  }
}
</script>
</body>
</html>`);
    } catch (error) {
      console.error("[WEB SERVER]", error);

      if (!res.headersSent) {
        sendJson(res, 400, {
          success: false,
          message: "تعذر تنفيذ الطلب"
        });
      }
    }
  });

  const port = Number(process.env.PORT || 8080);

  server.listen(port, "0.0.0.0", () => {
    console.log("DAHAR BOT Web Server Running:", port);
  });
}
