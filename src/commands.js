
import { Keyboard } from "grammy";

export function registerCommands(bot) {
  const menu = new Keyboard()
    .text("🔐 حماية الحسابات")
    .text("🎙️ تعديل الصوت")
    .row()
    .text("📨 النشر المحدد")
    .text("📢 النشر الجماعي")
    .row()
    .text("🔗 ربط حسابي")
    .text("📖 كيفية الاستخدام")
    .resized();

  bot.command("start", async (ctx) => {
    await ctx.reply(
      "💜 أهلاً بك في DAHAR BOT\n\nاختر الخدمة التي تريدها:",
      { reply_markup: menu }
    );
  });

  bot.hears("🔐 حماية الحسابات", async (ctx) => {
    await ctx.reply("🔐 أدوات وإرشادات حماية الحسابات.");
  });

  bot.hears("🎙️ تعديل الصوت", async (ctx) => {
    await ctx.reply("🎙️ خدمة تعديل الصوت قيد التطوير.");
  });

  bot.hears("📨 النشر المحدد", async (ctx) => {
    await ctx.reply("📨 ستتمكن من اختيار المحادثات التي وافقت على استقبال رسائلك.");
  });

  bot.hears("📢 النشر الجماعي", async (ctx) => {
    await ctx.reply("📢 النشر للمستلمين الموافقين فقط.");
  });

  bot.hears("🔗 ربط حسابي", async (ctx) => {
    await ctx.reply(
      "🔗 ربط حسابك في DAHAR\n\n" +
      "ميزة الربط الآمن قيد التجهيز.\n\n" +
      "⚠️ لا ترسل رمز الدخول أو كلمة مرور التحقق بخطوتين داخل البوت."
    );
  });

  bot.hears("📖 كيفية الاستخدام", async (ctx) => {
    await ctx.reply("📖 اختر الخدمة من القائمة الرئيسية.");
  });
}
