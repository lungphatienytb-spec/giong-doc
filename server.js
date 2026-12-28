import express from 'express';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import { TikTokLiveConnection, WebcastEvent } from 'tiktok-live-connector';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const app = express();
const PASS = process.env.APP_PASS;
if (!PASS) throw new Error('Thiếu APP_PASS (mật khẩu)');
const token = Buffer.from(PASS).toString('base64url');
const hasCookie = req => (req.headers.cookie || '').split('; ').includes('k=' + token);
app.use((req, res, next) => {
  if (hasCookie(req)) return next();
  const [, b64 = ''] = (req.headers.authorization || '').split(' ');
  const given = Buffer.from(b64, 'base64').toString().split(':').slice(1).join(':');
  if (given !== PASS) return res.set('WWW-Authenticate', 'Basic realm="giong-doc"').sendStatus(401);
  res.set('Set-Cookie', `k=${token}; HttpOnly; SameSite=Strict; Secure; Path=/; Max-Age=2592000`);
  next();
});
app.get('/', (req, res) => res.sendFile('index.html', { root: import.meta.dirname }));
app.use(express.json());
const server = createServer(app);

// Danh sách giọng miễn phí: tiếng Việt + giọng đa ngôn ngữ
app.get('/voices', async (req, res) => {
  try {
    const all = await new MsEdgeTTS().getVoices();
    res.json(all.filter(v => v.Locale === 'vi-VN' || v.ShortName.includes('Multilingual')).map(v => v.ShortName));
  } catch { res.json(['vi-VN-HoaiMyNeural', 'vi-VN-NamMinhNeural']); }
});

app.get('/tts', async (req, res) => {
  try {
    const tts = new MsEdgeTTS();
    await tts.setMetadata(req.query.voice || 'vi-VN-HoaiMyNeural', OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const text = String(req.query.text || '').slice(0, 250).replace(/[<>&]/g, ' ');
    const { audioStream } = tts.toStream(text);
    res.type('audio/mpeg');
    audioStream.on('error', () => res.end());
    audioStream.pipe(res);
  } catch { res.sendStatus(502); }
});

// Trợ lý AI: dùng API kiểu OpenAI bất kỳ (AI_URL, AI_KEY, AI_MODEL)
app.post('/ai', async (req, res) => {
  const { AI_URL, AI_KEY, AI_MODEL } = process.env;
  if (!AI_KEY) return res.status(400).json({ error: 'Chưa cấu hình AI' });
  try {
    const r = await fetch(AI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${AI_KEY}` },
      body: JSON.stringify({ model: AI_MODEL, messages: [{ role: 'user', content:
        `Viết 8 câu hỏi gợi chuyện ngắn, tiếng Việt, cho buổi livestream chủ đề: ${String(req.body.topic).slice(0, 200)}. Mỗi dòng một câu, không đánh số.` }] })
    });
    const j = await r.json();
    res.json({ lines: j.choices[0].message.content.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 8) });
  } catch { res.status(502).json({ error: 'Gọi AI lỗi' }); }
});

new WebSocketServer({ server, verifyClient: i => hasCookie(i.req) }).on('connection', ws => {
  let live;
  const send = o => ws.readyState === 1 && ws.send(JSON.stringify(o));
  const who = d => { const u = d.user || d; return u.nickname || u.uniqueId || u.displayId || 'bạn'; };
  ws.on('message', async raw => {
    try {
      const { username } = JSON.parse(raw);
      live?.disconnect();
      live = new TikTokLiveConnection(String(username).replace('@', '').trim(), { processInitialData: false, enableExtendedGiftInfo: true });
      live.on(WebcastEvent.CHAT, d => send({ type: 'chat', name: who(d), text: d.comment ?? d.content }));
      live.on(WebcastEvent.MEMBER, d => send({ type: 'join', name: who(d) }));
      live.on(WebcastEvent.FOLLOW, d => send({ type: 'follow', name: who(d) }));
      live.on(WebcastEvent.GIFT, d => {
        const g = d.giftDetails || d.gift || d;
        if ((g.giftType ?? g.type) === 1 && !d.repeatEnd) return; // chờ hết chuỗi combo
        send({ type: 'gift', name: who(d), gift: g.giftName || g.name || 'quà', count: d.repeatCount || 1 });
      });
      live.on('disconnected', () => send({ type: 'status', text: 'Đã ngắt kết nối' }));
      await live.connect();
      send({ type: 'status', text: 'Đã kết nối' });
    } catch (e) { send({ type: 'status', text: 'Không kết nối được: ' + e.message }); }
  });
  ws.on('close', () => live?.disconnect());
});

server.listen(process.env.PORT || 3000, '0.0.0.0', () => console.log('Đang chạy'));
