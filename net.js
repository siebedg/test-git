// Tv en gsm's praten via meerdere openbare MQTT-servers tegelijk: valt er een uit, dan nemen de andere over.
const BROKERS = ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt", "wss://test.mosquitto.org:8081/mqtt",
  "wss://mqtt.eclipseprojects.io:443/mqtt", ["wss://demo.tbmq.io:443/mqtt", "demo"], ["wss://public.cloud.shiftr.io:443/mqtt", "public", "public"]];
const rnd = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => "ABCDEFGHJKLMNPRSTUVWXYZ"[b % 23]).join("");
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
function net(code, sub, pub, onMsg, onStatus) {
  const t = "siebe-bierquiz-v1/" + code + "/";
  const cs = BROKERS.map(b => {
    const [u, username, password] = [].concat(b);
    const c = mqtt.connect(u, { ...(username && { username, password }), reconnectPeriod: 2000, connectTimeout: 7000, clientId: "bq" + rnd(12) });
    c.on("connect", () => { c.subscribe(t + sub); onStatus(up()); });
    c.on("close", () => onStatus(up()));
    c.on("error", () => {});
    c.on("message", (_, m) => { let o; try { o = JSON.parse(m.toString()); } catch { return; } if (o && typeof o === "object") onMsg(o); });
    return c;
  });
  const up = () => cs.filter(c => c.connected).length;
  return { up, send(o) { const s = JSON.stringify(o); cs.forEach(c => c.connected && c.publish(t + pub, s)); }, stop() { cs.forEach(c => c.end(true)); } };
}
async function wakker() { try { await navigator.wakeLock.request("screen"); } catch {} }
document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && wakker());
document.addEventListener("click", wakker, { once: true });
