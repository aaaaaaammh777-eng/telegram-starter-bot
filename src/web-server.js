import http from "node:http";

export function startWebServer() {
  const server = http.createServer((req, res) => {
    res.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8"
    });

    res.end(`
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script src="https://telegram.org/js/telegram-web-app.js"></script>
<title>DAHAR BOT</title>
<style>
body {
  margin: 0;
  background: #090812;
  color: white;
  font-family: Arial;
  text-align: center;
  padding: 25px 15px;
}
h1 { color: #a855f7; margin-top: 35px; }
p { color: #aaa; }
.services {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 30px;
}
button {
  background: #191329;
  color: white;
  border: 1px solid #7135a8;
  border-radius: 14px;
  padding: 22px 8px;
  font-size: 15px;
}
</style>
</head>
<body>
<h1>DAHAR BOT 💜</h1>
<p>منصتك الذكية لخدمات تيليجرام</p>
<div class="services">
<button>ربط حسابي</button>
<button>النشر المحدد</button>
<button>النشر الجماعي</button>
<button>تحويل النص إلى صوت</button>
<button>حماية الحسابات</button>
<button>الإرشادات</button>
</div>
<script>
const app = window.Telegram.WebApp;
app.ready();
app.expand();
</script>
</body>
</html>
    `);
  });

  const port = Number(process.env.PORT || 3000);
  server.listen(port, () => {
    console.log("خادم ويب بوت دحر يعمل على المنفذ", port);
  });
}
