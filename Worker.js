export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (url.pathname !== "/api/notify-order") return new Response("Not found", { status: 404 });
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });

    try {
      const auth = request.headers.get("Authorization") || "";
      if (!auth.startsWith("Bearer ")) return json({ ok:false, error:"Login required" }, 401, cors);
      const token = auth.slice(7);
      const verify = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
        headers: { "apikey": env.SUPABASE_ANON_KEY, "Authorization": `Bearer ${token}` }
      });
      if (!verify.ok) return json({ ok:false, error:"Invalid login session" }, 401, cors);
      const user = await verify.json();

      const o = await request.json();
      const required = ["order_id","category","mobile","amount","utr"];
      if (!o || required.some(k => o[k] === undefined || o[k] === null || String(o[k]).trim() === "")) {
        return json({ ok:false, error:"Missing order details" }, 400, cors);
      }
      const safe = v => String(v ?? "").replace(/[\r\n]/g," ").slice(0,180);
      const message = [
        "🛍️ DUBEY STORE — NEW ORDER",
        `Order ID: ${safe(o.order_id)}`,
        `Customer: ${safe(user.email || user.id)}`,
        `Category: ${safe(o.category)}`,
        `Operator: ${safe(o.operator)}`,
        `Service: ${safe(o.service_name)}`,
        `Mobile: ${safe(o.mobile)}`,
        `Amount: ₹${safe(o.amount)}`,
        `UTR: ${safe(o.utr)}`,
        `Status: ${safe(o.status || "Pending")}`
      ].join("\n");

      const tg = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type":"application/json" },
        body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: message })
      });
      const result = await tg.json();
      if (!tg.ok || !result.ok) return json({ ok:false, error:"Telegram API rejected the message" }, 502, cors);
      return json({ ok:true }, 200, cors);
    } catch (e) {
      return json({ ok:false, error:"Server error" }, 500, cors);
    }
  }
};
function json(data, status=200, headers={}) {
  return new Response(JSON.stringify(data), {
    status, headers: { "Content-Type":"application/json", ...headers }
  });
}
