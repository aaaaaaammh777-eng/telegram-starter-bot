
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
  margin-top: 35px;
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
  margin: 35px auto 25px;
  max-width: 430px;
  padding: 25px 18px;
  background: rgba(25, 15, 43, .94);
  border: 1px solid #8735c8;
  border-radius: 22px;
  box-shadow: 0 0 30px #8e2ddc33;
}

h2 {
  color: #d8a5ff;
}

.description {
  color: #b8a9c8;
  line-height: 1.9;
}

input {
  width: 100%;
  margin: 8px 0;
  padding: 15px;
  border: 1px solid #70409a;
  border-radius: 12px;
  background: #100a1b;
  color: white;
  font-size: 16px;
  outline: none;
  text-align: center;
}

input:focus {
  border-color: #bd83ff;
}

button {
  width: 100%;
  margin-top: 10px;
  border: 1px solid #bd83ff;
  border-radius: 13px;
  padding: 15px;
  color: white;
  font-size: 15px;
  font-weight: bold;
  background: linear-gradient(100deg, #55118c, #922be0);
  cursor: pointer;
}

button:disabled {
  opacity: .5;
}

.secondary {
  background: #241334;
  border-color: #70409a;
}

.account {
  margin-top: 12px;
  padding: 13px;
  background: #160d24;
  border: 1px solid #70409a;
  border-radius: 12px;
}

.account button {
  background: #551b36;
  border-color: #a34b75;
}

#status {
  min-height: 25px;
  color: #d8a5ff;
  margin-top: 16px;
  line-height: 1.8;
  overflow-wrap: anywhere;
}

.hidden {
  display: none;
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

<div class="logo">♛ DAHAR BOT</div>

<p class="subtitle">
منصتك الذكية لخدمات تيليجرام
<br>
أهلاً بك في عالم دهار
</p>

<div class="login-card">

  <h2>ربط حساب تيليجرام</h2>

  <p class="description" id="welcome">
    سجّل دخولك أولاً للتحقق من هويتك.
  </p>

  <button id="authButton" onclick="authenticate()">
    التحقق من هويتي
  </button>

  <div id="loginSection" class="hidden">

    <p class="description">
      أدخل رقم هاتف الحساب الذي تريد ربطه
      مع مفتاح الدولة.
    </p>

    <input
      id="phone"
      type="tel"
      placeholder="+9665xxxxxxxx"
      autocomplete="tel"
    >

    <button id="sendCodeButton" onclick="sendCode()">
      إرسال رمز التحقق
    </button>

    <div id="codeSection" class="hidden">
      <input
        id="code"
        type="text"
        inputmode="numeric"
        placeholder="رمز التحقق"
        autocomplete="one-time-code"
      >

      <button onclick="confirmCode()">
        تأكيد الرمز
      </button>
    </div>

    <div id="passwordSection" class="hidden">
      <p class="description">
        هذا الحساب يتطلب كلمة مرور التحقق بخطوتين.
      </p>

      <input
        id="password"
        type="password"
        placeholder="كلمة مرور التحقق بخطوتين"
        autocomplete="current-password"
      >

      <button onclick="confirmPassword()">
        تأكيد كلمة المرور
      </button>
    </div>

    <button class="secondary" onclick="cancelLogin()">
      إلغاء عملية الربط
    </button>

    <div id="accountsSection">
      <h2>حساباتي المرتبطة</h2>
      <div id="accountsList"></div>
      <button class="secondary" onclick="loadAccounts()">
        تحديث الحسابات
      </button>
    </div>

  </div>

  <p id="status"></p>
</div>

<p class="note">
DAHAR BOT © جميع الحقوق محفوظة
</p>

<script>
const app = window.Telegram.WebApp;
app.ready();
app.expand();

const statusBox = document.getElementById("status");

function showStatus(message) {
  statusBox.textContent = message;
}

async function apiRequest(path, data = {}) {
  const response = await fetch(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-telegram-init-data": app.initData
    },
    body: JSON.stringify(data)
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    if (result.requiresPassword) return result;
    throw new Error(result.message || "تعذر تنفيذ الطلب");
  }

  return result;
}

async function authenticate() {
  if (!app.initData) {
    showStatus("افتح التطبيق من داخل Telegram أولاً.");
    return;
  }

  const button = document.getElementById("authButton");
  button.disabled = true;
  showStatus("جارٍ التحقق من هويتك...");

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

    document.getElementById("welcome").textContent =
      "أهلاً بك " + result.user.firstName +
      "، تم التحقق من هويتك بنجاح.";

    document.getElementById("loginSection").classList.remove("hidden");
    button.classList.add("hidden");

    showStatus("تم التحقق بنجاح.");

    await loadAccounts();

  } catch (error) {
    showStatus(error.message);
    button.disabled = false;
  }
}

async function sendCode() {
  const phone = document.getElementById("phone").value.trim();

  if (!/^\\+[1-9]\\d{7,14}$/.test(phone)) {
    showStatus("اكتب رقم الهاتف مع مفتاح الدولة.");
    return;
  }

  const button = document.getElementById("sendCodeButton");
  button.disabled = true;

  try {
    await apiRequest("/api/login/request-code", {
      phoneNumber: phone
    });

    document.getElementById("codeSection").classList.remove("hidden");
    showStatus("تم طلب الرمز. تحقق من رسائل Telegram.");

  } catch (error) {
    showStatus(error.message);
  } finally {
    button.disabled = false;
  }
}

async function confirmCode() {
  const code = document.getElementById("code").value.trim();

  try {
    const result = await apiRequest("/api/login/confirm-code", {
      code: code
    });

    if (result.requiresPassword) {
      document.getElementById("passwordSection").classList.remove("hidden");
      showStatus("أدخل كلمة مرور التحقق بخطوتين.");
      return;
    }

    showStatus(result.message || "تم ربط الحساب بنجاح.");
    document.getElementById("codeSection").classList.add("hidden");
    await loadAccounts();

  } catch (error) {
    showStatus(error.message);
  }
}

async function confirmPassword() {
  const password = document.getElementById("password").value;

  if (!password) {
    showStatus("أدخل كلمة المرور.");
    return;
  }

  try {
    const result = await apiRequest("/api/login/confirm-password", {
      password: password
    });

    document.getElementById("password").value = "";
    document.getElementById("passwordSection").classList.add("hidden");
    document.getElementById("codeSection").classList.add("hidden");

    showStatus(result.message || "تم ربط الحساب بنجاح.");
    await loadAccounts();

  } catch (error) {
    showStatus(error.message);
  }
}

async function cancelLogin() {
  try {
    await apiRequest("/api/login/cancel");

    document.getElementById("codeSection").classList.add("hidden");
    document.getElementById("passwordSection").classList.add("hidden");
    document.getElementById("code").value = "";
    document.getElementById("password").value = "";

    showStatus("تم إلغاء عملية الربط.");
  } catch (error) {
    showStatus(error.message);
  }
}

async function loadAccounts() {
  try {
    const result = await apiRequest("/api/accounts");
    const list = document.getElementById("accountsList");

    list.replaceChildren();

    if (!result.accounts || result.accounts.length === 0) {
      list.textContent = "لا توجد حسابات مرتبطة حالياً.";
      return;
    }

    result.accounts.forEach(account => {
      const item = document.createElement("div");
      item.className = "account";

      const phone = document.createElement("p");
      phone.textContent = account.phoneNumber;

      const removeButton = document.createElement("button");
      removeButton.textContent = "حذف الحساب";

      removeButton.onclick = async () => {
        if (!confirm("هل تريد حذف هذا الحساب من التطبيق؟")) {
          return;
        }

        try {
          await apiRequest("/api/accounts/delete", {
            accountId: account.id
          });

          showStatus("تم حذف الحساب.");
          await loadAccounts();

        } catch (error) {
          showStatus(error.message);
        }
      };

      item.appendChild(phone);
      item.appendChild(removeButton);
      list.appendChild(item);
    });

  } catch (error) {
    showStatus(error.message);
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
