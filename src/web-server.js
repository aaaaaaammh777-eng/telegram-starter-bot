
import http from "node:http";
import { verifyTelegramWebApp } from "./telegram-auth.js";
import { addUser } from "./database.js";

async function readRequestBody(req) {
  let body = "";
  
  for await (const chunk of req) {
    body += chunk;

    if (body.length > 16000) {
      throw new Error("حجم الطلب كبير");
    }
  }

  return JSON.parse(body);
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8"
  });

  res.end(JSON.stringify(data));
}




















export function startWebServer() {
  const server = http.createServer((req, res) => {
    res.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8"
    });

    res.end(`<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script src="https://telegram.org/js/telegram-web-app.js"></script>
<title>DAHAR BOT</title>

<style>
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
  padding: 25px 16px;
  background: #07040f;
  color: white;
  font-family: Arial, sans-serif;
  text-align: center;
  overflow-x: hidden;
}

/* الخلفية المتحركة */
.background {
  position: fixed;
  inset: 0;
  z-index: -2;
  background:
    radial-gradient(ellipse at 50% 40%, #35105d 0%, transparent 55%),
    linear-gradient(145deg, #05030b, #12071f, #05030b);
  animation: backgroundMove 8s ease-in-out infinite alternate;
}

@keyframes backgroundMove {
  from { filter: brightness(.65); }
  to { filter: brightness(1.3); }
}

/* الوميض */
.flash {
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background: #a855f7;
  opacity: 0;
  animation: flash 6s infinite;
}

@keyframes flash {
  0%, 42%, 45%, 100% { opacity: 0; }
  43% { opacity: .10; }
  44% { opacity: .025; }
}

/* الهالة البنفسجية */
.glow {
  position: fixed;
  width: 260px;
  height: 260px;
  border-radius: 50%;
  background: #8b00ff;
  filter: blur(100px);
  opacity: .25;
  top: 20%;
  left: 50%;
  transform: translateX(-50%);
  animation: glowMove 7s infinite alternate;
  z-index: -1;
}

@keyframes glowMove {
  from { opacity: .12; transform: translate(-70%, 0); }
  to { opacity: .4; transform: translate(-30%, 40px); }
}

.logo {
  margin-top: 45px;
  color: #d8a5ff;
  font-size: 34px;
  font-weight: bold;
  letter-spacing: 3px;
  text-shadow: 0 0 12px #a855f7, 0 0 35px #7900ff;
  animation: logoGlow 3s infinite alternate;
}

@keyframes logoGlow {
  from { text-shadow: 0 0 8px #8b5cf6; }
  to { text-shadow: 0 0 22px #c084fc, 0 0 45px #8b00ff; }
}

.subtitle {
  color: #c9b4dc;
  margin-top: 12px;
  line-height: 1.8;
}

.login-card {
  margin: 45px auto 25px;
  max-width: 420px;
  padding: 28px 20px;
  background: rgba(25, 15, 43, .82);
  border: 1px solid #8735c8;
  border-radius: 22px;
  box-shadow: 0 0 30px rgba(142, 45, 220, .2);
  backdrop-filter: blur(10px);
}

.login-card h2 {
  color: #d8a5ff;
}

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
  background-size: 200% 100%;
  box-shadow: 0 0 18px #7e22ce66;
  animation: buttonGlow 4s infinite;
}

@keyframes buttonGlow {
  0%, 100% { background-position: 0%; }
  50% { background-position: 100%; }
}

.note {
  color: #887b9b;
  font-size: 12px;
  line-height: 1.8;
  margin-top: 25px;
}
</style>
</head>

<body>

<div class="background"></div>
<div class="flash"></div>
<div class="glow"></div>

<div class="logo">♛ DAHAR BOT</div>

<p class="subtitle">
منصتك الذكية لخدمات تيليجرام
<br>
أهلاً بك في عالم دهار
</p>

<div class="login-card">
  <h2>ربط حسابي</h2>

  <p>
  اربط حساب تيليجرام الشخصي لتتمكن من استخدام خدمات DAHAR BOT.
  </p>

  <button onclick="startLink()">
  ♛ ربط حسابي الشخصي
  </button>

  <p class="note">
  تتم حماية بيانات حسابك وتشفير جلسة الاتصال.
  </p>
</div>

<p class="note">
DAHAR BOT © جميع الحقوق محفوظة
</p>

<script>
const app = window.Telegram.WebApp;

app.ready();
app.expand();

function startLink() {
  app.showAlert(
    "ربط الحساب الشخصي قيد التجهيز. لن نطلب رمز الدخول أو كلمة المرور قبل تجهيز نظام ربط آمن."
  );
}
</script>

</body>
</html>`);
  });

  const port = Number(process.env.PORT || 8080);

  server.listen(port, "0.0.0.0", () => {
    console.log("DAHAR BOT Web Server Running:", port);
  });
}
