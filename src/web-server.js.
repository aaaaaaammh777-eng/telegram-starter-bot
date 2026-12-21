
import http from "node:http";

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
* { box-sizing: border-box; }
body {
  margin: 0;
  padding: 24px 16px;
  background: #090812;
  color: white;
  font-family: Arial, sans-serif;
  text-align: center;
}
h1 { color: #b76aff; margin-top: 30px; }
p { color: #aaa; }
.plans { margin-top: 30px; display: grid; gap: 15px; }
.plan {
  background: #191329;
  border: 1px solid #7135a8;
  border-radius: 16px;
  padding: 20px;
}
.plan h2 { color: #c084fc; }
.plan p { line-height: 1.8; }
.note { font-size: 13px; margin-top: 25px; }
</style>
</head>
<body>
<h1>DAHAR BOT 💜</h1>
<p>منصتك الذكية لخدمات تيليجرام</p>

<div class="plans">
  <div class="plan">
    <h2>VIP</h2>
    <p>اشتراك لمدة 7 أيام</p>
  </div>

  <div class="plan">
    <h2>VIP PLUS</h2>
    <p>اشتراك لمدة 30 يومًا</p>
  </div>

  <div class="plan">
    <h2>LEGENDARY</h2>
    <p>اشتراك مدى الحياة</p>
  </div>
</div>

<p class="note">
تفعيل العضوية يكون بعد تأكيد الدفع فقط.
</p>

<script>
const app = window.Telegram.WebApp;
app.ready();
app.expand();
</script>
</body>
</html>`);
  });

  const port = Number(process.env.PORT || 3000);
  server.listen(port, () => {
    console.log("DAHAR BOT Web Server Running:", port);
  });
}
