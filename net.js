// Alle toestellen praten via meerdere openbare MQTT-servers tegelijk: valt er een uit, dan nemen de andere over.
const BROKERS = ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt", "wss://test.mosquitto.org:8081/mqtt",
  "wss://mqtt.eclipseprojects.io:443/mqtt", ["wss://demo.tbmq.io:443/mqtt", "demo"], ["wss://public.cloud.shiftr.io:443/mqtt", "public", "public"]];
const rnd = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => "ABCDEFGHJKLMNPRSTUVWXYZ"[b % 23]).join("");
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
// kanalen: h = van de host, c = naar de host, d = tekening
function net(code, subs, onMsg, onStatus) {
  const t = "siebe-spelavond-v3/" + code + "/";
  const cs = BROKERS.map(b => {
    const [u, username, password] = [].concat(b);
    const c = mqtt.connect(u, { ...(username && { username, password }), reconnectPeriod: 2500, connectTimeout: 7000, clientId: "sa" + rnd(12) });
    c.on("connect", () => { subs.forEach(k => c.subscribe(t + k)); onStatus(up()); });
    c.on("close", () => onStatus(up()));
    c.on("error", () => {});
    c.on("message", (tp, m) => { let o; try { o = JSON.parse(m.toString()); } catch { return; } if (o && typeof o === "object") onMsg(tp.slice(t.length), o); });
    return c;
  });
  const up = () => cs.filter(c => c.connected).length;
  return { up, send(k, o) { const s = JSON.stringify(o); cs.forEach(c => c.connected && c.publish(t + k, s)); }, stop() { cs.forEach(c => c.end(true)); } };
}
let slot = null;
async function wakker() { try { if (!slot || slot.released) slot = await navigator.wakeLock.request("screen"); } catch {} }
document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && wakker());
document.addEventListener("click", wakker);
