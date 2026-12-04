/* ふよふよメモ: genre characters (bean blobs with faces, moods and reactions) + synthesized sound effects. */
(() => {
"use strict";
const TAU = Math.PI * 2;
const INK = "#1d1a2b";
const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function hashStr(s){ let h = 2166136261; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function seeded(seed){ let a = seed || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const pickS = (r, arr) => arr[Math.floor(r() * arr.length)];
const easeOutBack = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };

/* ---------- colour ---------- */
function hexToHsl(hex){
  const n = parseInt((hex || "#888888").slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2;
  if (mx !== mn){ const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  return [h, s, l];
}
function hslToHex(h, s, l){
  const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = n => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))));
  return "#" + [f(0), f(8), f(4)].map(v => v.toString(16).padStart(2, "0")).join("");
}
const shade = (hex, dl) => { const [h, s, l] = hexToHsl(hex); return hslToHex(h, s, clamp(l + dl, 0, 1)); };
function familyColor(hex, k){
  const [h, s, l] = hexToHsl(hex);
  const dl = [-.1, .09, -.17, .15, -.05, .2, -.13][k % 7], dh = [-7, 6, -4, 9, -10, 3, 5][k % 7];
  return hslToHex((h + dh + 360) % 360, clamp(s, .45, 1), clamp(l + dl, .32, .8));
}

/* ---------- personalities ---------- */
const PERSONAS = {
  genki:  { name:"げんき",   voice:1.25, blink:[1.6,4],  chat:1.4, idles:["hop","spin","sparkle","sing","hop"],
    say:{ tap:["やっほー！","えへへ！","なになに？","いぇーい！"], receive:["わーい！","もぐもぐ！","おいしい！"], lose:["またね！","ばいばーい"], welcome:["こっちこっち！","いらっしゃい！"],
          chat:["ねえねえ！","きいて！","♪","！","すごくない？"], scared:["わっ！"], wake:["おはよ！"], born:["うまれた！"], proud:["すごいでしょ！"], pick:["わたし？","まかせて！"] } },
  shy:    { name:"照れ屋",   voice:1.4,  blink:[1,2.5],  chat:.6,  idles:["blush","lookaway","blush"],
    say:{ tap:["あわわ…","み、見ないで…","えっと…"], receive:["あ、ありがと…"], lose:["さみしい…"], welcome:["よ、よかったら…"],
          chat:["…あの","……","？"], scared:["ひっ"], wake:["……おはよ"], born:["こ、こんにちは…"], proud:["…えへ"], pick:["わ、わたし…？"] } },
  cool:   { name:"クール",   voice:.8,   blink:[3,6],    chat:.7,  idles:["smirk","wink","smirk"],
    say:{ tap:["ふっ","なにか用？","…まあね"], receive:["悪くない","受け取った"], lose:["行けよ"], welcome:["来いよ"],
          chat:["…","ふーん","へぇ"], scared:["…っ"], wake:["…起きてた"], born:["よろしく"], proud:["当然だ"], pick:["俺か"] } },
  sleepy: { name:"ねむたい", voice:.7,   blink:[2,4],    chat:.5,  idles:["yawn","doze","yawn"],
    say:{ tap:["ふぁ…","ねむ…","んー？"], receive:["むにゃ…ありがと"], lose:["…zzz"], welcome:["おいで…"],
          chat:["ふぁぁ","zzz","…"], scared:["はっ！"], wake:["…あと5分"], born:["…ねむい"], proud:["…むふ"], pick:["…よんだ？"] } },
  grumpy: { name:"むっつり", voice:.6,   blink:[2.5,5],  chat:.8,  idles:["huff","grumble","huff"],
    say:{ tap:["なに？","さわるな","むっ"], receive:["…ふん、もらっとく"], lose:["勝手にしろ"], welcome:["…来れば？"],
          chat:["むー","はぁ…","ちっ"], scared:["おわっ！？"], wake:["うるさいな"], born:["…なんだよ"], proud:["…ふん"], pick:["…で？"] } },
  silly:  { name:"おちゃめ", voice:1.1,  blink:[1.5,3.5],chat:1.3, idles:["tongue","wiggle","dizzy","spin"],
    say:{ tap:["べー！","くすぐったい！","にゃはは"], receive:["ぱくっ！","うまっ！"], lose:["いってら〜"], welcome:["おいでおいで〜"],
          chat:["にゃは","ぷぷっ","？？"], scared:["ぎゃー！"], wake:["ふっかつ！"], born:["じゃじゃーん！"], proud:["どやっ"], pick:["ぼく！ぼく！"] } },
  dreamy: { name:"夢見がち", voice:1.0,  blink:[2,5],    chat:.9,  idles:["love","sing","sparkle"],
    say:{ tap:["きらきら〜","うふふ","♡"], receive:["すてき…♡","たからもの"], lose:["いってらっしゃい"], welcome:["いらっしゃい♡"],
          chat:["♪","♡","ふわ〜"], scared:["きゃっ"], wake:["いい夢みた"], born:["はじめまして♡"], proud:["うっとり"], pick:["わたし？♡"] } },
};
const BODY = { round:[1,1,0], bean:[.86,1.1,.06], wide:[1.14,.88,.04], egg:[.94,1.02,.12], tall:[.8,1.16,.03] };

function create(gid, color){
  const r = seeded(hashStr(gid));
  const persona = pickS(r, Object.keys(PERSONAS));
  const P = PERSONAS[persona];
  const face = {
    eye: pickS(r, ["dot","dot","white","oval","lash","tall"]),
    mouth: pickS(r, ["smile","grin","small","cat","toothy","smile"]),
    gap: .27 + r() * .14, eyeY: -.2 + r() * .14, eyeR: .1 + r() * .06,
    cheeks: r() < .5, brows: r() < .3, body: pickS(r, Object.keys(BODY)), wob: .7 + r() * .8, tilt: (r() - .5) * .12,
  };
  if (persona === "grumpy"){ face.brows = true; face.mouth = "flat"; }
  if (persona === "sleepy") face.eye = "half";
  if (persona === "cool" && r() < .6) face.eye = "half";
  if (persona === "shy") face.cheeks = true;
  if (persona === "genki" && r() < .5) face.mouth = "grin";
  return { gid, color, persona, P, face, voice:P.voice * (.85 + r() * .3),
    t:r() * 100, blinkAt:rand(.5, 3), blink:0, look:{x:0,y:0}, lookT:{x:0,y:0}, lookUntil:0, glanceAt:rand(1, 4),
    emo:"neutral", emoUntil:0, sq:0, sqV:0, hop:0, hopV:0, rot:0, rotV:0, shake:0, talk:0, chomp:0,
    fx:[], bubble:null, born:1, nextIdle:rand(4, 10), asleep:false, fxClock:0, lastSay:-9 };
}

/* ---------- sound (Web Audio, no files) ---------- */
const Sfx = (() => {
  let ac = null, master = null, lastAmbient = 0;
  const last = {};
  let muted = false; try { muted = localStorage.getItem("fuyo-mute") === "1"; } catch {}
  function ctx(){
    if (muted) return null;
    if (!ac){ try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .2; master.connect(ac.destination); } catch { return null; } }
    if (ac.state === "suspended") ac.resume();
    return ac;
  }
  const unlock = () => { ctx(); };
  addEventListener("pointerdown", unlock, { once:true, capture:true });
  addEventListener("keydown", unlock, { once:true, capture:true });
  function tone({ type="sine", f0=440, f1=f0, dur=.1, vol=.5, delay=0, attack=.004, vib=0, filter=0 }){
    const a = ctx(); if (!a) return;
    const t0 = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    if (vib){ const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = 7; lg.gain.value = vib; l.connect(lg); lg.connect(o.frequency); l.start(t0); l.stop(t0 + dur + .05); }
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + attack); g.gain.exponentialRampToValueAtTime(.0008, t0 + dur);
    let node = o;
    if (filter){ const f = a.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = filter; o.connect(f); node = f; }
    node.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + .05);
  }
  let noiseBuf = null;
  function noise({ dur=.2, f0=1000, f1=f0, q=1, vol=.4, delay=0, type="bandpass" }){
    const a = ctx(); if (!a) return;
    if (!noiseBuf){ noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t0 = a.currentTime + delay, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noiseBuf; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0008, t0 + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t0); s.stop(t0 + dur + .05);
  }
  const N = n => 440 * Math.pow(2, (n - 69) / 12);
  const lib = {
    pop:     (p=1) => { tone({ f0:500*p, f1:1300*p, dur:.09, vol:.5 }); noise({ dur:.03, f0:3000, vol:.15 }); },
    boop:    (p=1) => tone({ type:"triangle", f0:420*p, f1:300*p, dur:.12, vol:.45 }),
    tick:    () => tone({ type:"square", f0:1800, dur:.025, vol:.08 }),
    chirp:   (p=1, n=2) => { for (let i = 0; i < n; i++){ const b = 520*p*rand(.85,1.25); tone({ type:"triangle", f0:b, f1:b*rand(.7,1.5), dur:.075, vol:.32, delay:i*.095, filter:2600 }); } },
    giggle:  (p=1) => { [1,1.2,1.05,1.3,1.1].forEach((k,i) => tone({ type:"triangle", f0:600*p*k, f1:520*p*k, dur:.06, vol:.3, delay:i*.07, filter:3000 })); },
    gulp:    () => { tone({ f0:320, f1:120, dur:.12, vol:.5 }); tone({ f0:200, f1:90, dur:.12, vol:.4, delay:.13 }); },
    whoosh:  () => noise({ dur:.28, f0:300, f1:2600, q:1.4, vol:.35 }),
    crunch:  () => { noise({ dur:.22, f0:900, f1:200, q:.7, vol:.55, type:"lowpass" }); tone({ type:"square", f0:140, f1:40, dur:.25, vol:.18 }); noise({ dur:.08, f0:2500, vol:.25, delay:.1 }); },
    bonk:    () => { tone({ f0:240, f1:70, dur:.16, vol:.55 }); noise({ dur:.04, f0:2000, vol:.2 }); },
    sparkle: () => [84,88,91,96].forEach((n,i) => tone({ f0:N(n), dur:.12, vol:.18, delay:i*.055 })),
    sad:     (p=1) => tone({ type:"triangle", f0:520*p, f1:300*p, dur:.45, vol:.3, vib:8, filter:2000 }),
    surprise:(p=1) => tone({ f0:320*p, f1:950*p, dur:.15, vol:.4 }),
    boing:   (p=1) => { tone({ type:"triangle", f0:200*p, f1:650*p, dur:.12, vol:.35 }); tone({ type:"triangle", f0:650*p, f1:330*p, dur:.18, vol:.25, delay:.11, vib:20 }); },
    whee:    (p=1) => tone({ type:"square", f0:400*p, f1:950*p, dur:.22, vol:.1, filter:2200 }),
    snore:   () => noise({ dur:.7, f0:250, f1:500, q:3, vol:.18, type:"lowpass" }),
    open:    () => tone({ f0:520, f1:820, dur:.08, vol:.2 }),
    close:   () => tone({ f0:820, f1:480, dur:.08, vol:.2 }),
    party:   () => { [72,76,79,84,88].forEach((n,i) => tone({ type:"triangle", f0:N(n), dur:.16, vol:.25, delay:i*.07 })); for (let i = 0; i < 6; i++) noise({ dur:.05, f0:rand(3000,6000), vol:.12, delay:.1 + i*.06 }); },
    birth:   () => { tone({ f0:300, f1:1200, dur:.3, vol:.35 }); [88,91,96].forEach((n,i) => tone({ f0:N(n), dur:.12, vol:.16, delay:.28 + i*.06 })); },
    poof:    () => noise({ dur:.3, f0:1500, f1:400, q:.8, vol:.35 }),
    squish:  () => { tone({ f0:170, f1:270, dur:.1, vol:.35 }); noise({ dur:.08, f0:500, vol:.15, type:"lowpass" }); },
    plop:    () => tone({ f0:700, f1:220, dur:.1, vol:.4 }),
    yawn:    (p=1) => tone({ type:"triangle", f0:430*p, f1:240*p, dur:.6, vol:.22, vib:6, filter:1500 }),
    huff:    () => noise({ dur:.22, f0:700, f1:300, vol:.3, type:"lowpass" }),
    hum:     (p=1) => { const s = pick([[72,76,79],[76,74,72],[79,76,81],[72,79,76]]); s.forEach((n,i) => tone({ f0:N(n)*p*.5, dur:.2, vol:.18, delay:i*.2, vib:4 })); },
    heart:   () => { tone({ f0:660, dur:.12, vol:.2 }); tone({ f0:880, dur:.18, vol:.2, delay:.1 }); },
    error:   () => { tone({ type:"square", f0:160, dur:.12, vol:.12 }); tone({ type:"square", f0:130, dur:.15, vol:.12, delay:.14 }); },
  };
  function play(name, opts = {}){
    if (muted || !lib[name]) return;
    const now = performance.now();
    if (opts.ambient){ if (now - lastAmbient < 1400) return; lastAmbient = now; }
    if (now - (last[name] || 0) < (opts.gap ?? 45)) return;
    last[name] = now;
    try { lib[name](...(opts.args || [])); } catch {}
  }
  return { play, get muted(){ return muted; }, setMuted(v){ muted = v; try { localStorage.setItem("fuyo-mute", v ? "1" : "0"); } catch {} if (!v) ctx(); } };
})();

/* ---------- behaviour ---------- */
function setEmo(c, emo, dur){ c.emo = emo; c.emoUntil = c.t + dur; }
function say(c, text, dur = 1.6){ if (!text) return; c.bubble = { text, t0:c.t, dur }; c.lastSay = c.t; }
function sayKind(c, kind, chance = 1){ if (Math.random() < chance) say(c, pick(c.P.say[kind] || ["！"])); }
function hop(c, v = 2.2){ if (c.hop < .05) c.hopV = v; }
function squash(c, v = 2.5){ c.sqV += v; }
function spawn(c, kind, n = 1, opt = {}){
  for (let i = 0; i < n; i++){
    const a = opt.a ?? rand(-Math.PI * .85, -Math.PI * .15);
    const sp = opt.sp ?? rand(.6, 1.4);
    c.fx.push({ kind, x:(opt.x ?? rand(-.6, .6)), y:(opt.y ?? -.7), vx:Math.cos(a) * sp, vy:Math.sin(a) * sp, g:opt.g ?? 0,
      life:opt.life ?? rand(.8, 1.4), max:0, rot:rand(0, TAU), vr:rand(-6, 6), hue:rand(0, 360), s:opt.s ?? rand(.8, 1.2) });
    c.fx[c.fx.length - 1].max = c.fx[c.fx.length - 1].life;
  }
}
function lookAt(c, dx, dy, dur = 1.5){
  const d = Math.hypot(dx, dy) || 1; c.lookT = { x:dx / d, y:dy / d }; c.lookUntil = c.t + dur;
}
const V = c => c.voice;

function react(c, kind, opt = {}){
  if (!c) return;
  if (c.asleep && !["wake","scared","party","bonk"].includes(kind)) return;
  switch (kind){
    case "tap": {
      squash(c, 3.2);
      const p = c.persona;
      if (p === "genki"){ setEmo(c, "happy", 1.4); hop(c, 2.6); Sfx.play("giggle", { args:[V(c)] }); spawn(c, "star", 4); }
      else if (p === "shy"){ setEmo(c, "shy", 1.8); lookAt(c, opt.dx > 0 ? -1 : 1, .6, 1.6); Sfx.play("chirp", { args:[V(c), 1] }); }
      else if (p === "cool"){ setEmo(c, Math.random() < .5 ? "wink" : "smug", 1.2); Sfx.play("tick"); Sfx.play("chirp", { args:[V(c), 1] }); }
      else if (p === "sleepy"){ setEmo(c, "yawn", 1.4); Sfx.play("yawn", { args:[V(c)] }); }
      else if (p === "grumpy"){ setEmo(c, "angry", 1.4); c.shake = .6; spawn(c, "smoke", 3, { y:-.9 }); Sfx.play("huff"); }
      else if (p === "silly"){ setEmo(c, "tongue", 1.4); c.rotV += 12; Sfx.play("boing", { args:[V(c)] }); }
      else { setEmo(c, "love", 1.6); spawn(c, "heart", 3); Sfx.play("heart"); }
      sayKind(c, "tap");
      break;
    }
    case "receive":
      c.chomp = .7; setTimeout(() => { setEmo(c, "happy", 1.4); hop(c, 1.8); spawn(c, "star", 5); }, 600);
      sayKind(c, "receive", .7); Sfx.play("gulp"); break;
    case "welcome": setEmo(c, "excited", 2.5); squash(c, 1.5); if (c.t - c.lastSay > 2.5) sayKind(c, "welcome", .8); Sfx.play("chirp", { args:[V(c), 1], gap:300 }); break;
    case "unwelcome": if (c.emo === "excited") setEmo(c, "neutral", .1); break;
    case "lose": setEmo(c, "sad", 1.8); spawn(c, "tear", 2, { x:.3, y:-.1, a:Math.PI/2, sp:.4, g:2 }); sayKind(c, "lose", .7); Sfx.play("sad", { args:[V(c)], gap:200 }); break;
    case "worried": setEmo(c, "nervous", 3); spawn(c, "sweat", 1, { x:.7, y:-.6, a:-.3, sp:.3, g:1.5 }); break;
    case "scared": setEmo(c, "scared", 1.6); c.shake = 1; hop(c, 1.2); spawn(c, "sweat", 2, { x:.7, y:-.6, g:1.5 }); sayKind(c, "scared", .4); break;
    case "cry": setEmo(c, "cry", 2.6); c.shake = .5; Sfx.play("sad", { args:[V(c) * .9], gap:200 }); break;
    case "birth": c.born = 0; setTimeout(() => { setEmo(c, "excited", 2); sayKind(c, "born"); spawn(c, "star", 8, { a:undefined }); }, 400); Sfx.play("birth"); break;
    case "proud": setEmo(c, "proud", 2); hop(c, 1.6); spawn(c, "star", 5); sayKind(c, "proud"); Sfx.play("sparkle"); break;
    case "love": setEmo(c, "love", 1.8); spawn(c, "heart", 4); Sfx.play("heart", { gap:300 }); break;
    case "surprised": setEmo(c, "surprised", 1); hop(c, 1.2); say(c, "！", .8); Sfx.play("surprise", { args:[V(c)], gap:150 }); break;
    case "laugh": setEmo(c, "laugh", 1.4); c.shake = .4; Sfx.play("giggle", { args:[V(c)], gap:250 }); break;
    case "nod": squash(c, 2); setTimeout(() => squash(c, 2), 220); setEmo(c, "happy", .8); break;
    case "think": setEmo(c, "thinking", opt.dur || 30); say(c, "…", opt.dur || 30); lookAt(c, .7, -1, opt.dur || 30); break;
    case "thinkDone": if (c.emo === "thinking"){ c.emo = "neutral"; c.bubble = null; c.lookUntil = 0; } break;
    case "hop": hop(c, opt.v || 2.4); Sfx.play("boing", { args:[V(c)], gap:60 }); break;
    case "dizzy": setEmo(c, "dizzy", 1.8); c.rotV += 10; Sfx.play("whee", { args:[V(c)], gap:400 }); break;
    case "relief": setEmo(c, "happy", 1); squash(c, 2.5); Sfx.play("plop"); break;
    case "grabbed": if (c.persona === "genki" || c.persona === "silly"){ setEmo(c, "excited", 3); Sfx.play("whee", { args:[V(c)] }); } else { setEmo(c, "scared", 3); Sfx.play("surprise", { args:[V(c)] }); } break;
    case "bonk": setEmo(c, "dizzy", 1); squash(c, 4); spawn(c, "star", 3, { y:-.9 }); say(c, pick(["いてっ","！","ごつん"]), .9); Sfx.play("bonk", { gap:300 }); break;
    case "sleep": c.asleep = true; setEmo(c, "sleepy", 9999); break;
    case "wake": c.asleep = false; setEmo(c, "surprised", .9); hop(c, 1.5); setTimeout(() => sayKind(c, "wake", .6), 300); break;
    case "nervous": setEmo(c, "nervous", 2); spawn(c, "sweat", 1, { x:.7, y:-.6, a:-.3, sp:.3, g:1.5 }); lookAt(c, Math.random() < .5 ? -1 : 1, 0, 1); if (Math.random() < .5) say(c, pick(["期限が…","あせあせ","まにあう？"]), 1.4); break;
    case "party": setEmo(c, "laugh", 2.4); hop(c, 2.8); spawn(c, "confetti", 10, { y:-1, sp:1.8, g:2.5 }); break;
    case "perk": setEmo(c, "excited", 1.5); hop(c, 1.2); break;
    case "meh": setEmo(c, "sleepy", 1.5); break;
    case "pick": setEmo(c, "excited", 1.5); hop(c, 2); sayKind(c, "pick"); Sfx.play("chirp", { args:[V(c), 2] }); break;
    case "guess": setEmo(c, "excited", 1.4); lookAt(c, 0, 1, 1.4); squash(c, 1.5); if (c.t - c.lastSay > 3) say(c, pick(["それ、わたし？","こっち？","！"]), 1.2); break;
    case "chat": c.talk = .7; setEmo(c, c.persona === "grumpy" ? "grumpy" : "happy", 1); sayKind(c, "chat"); Sfx.play("chirp", { args:[V(c), 2 + (Math.random() < .5 ? 1 : 0)], ambient:true }); break;
    case "respond": {
      const k = c.persona === "grumpy" ? pick(["angry","smug","nod"]) : c.persona === "shy" ? pick(["shy","nod","surprised"]) : pick(["laugh","surprised","nod","love","smug","happy"]);
      if (k === "laugh"){ setEmo(c, "laugh", 1.3); c.shake = .3; say(c, pick(["あはは！","ふふっ","わかる〜"]), 1.2); }
      else if (k === "surprised"){ setEmo(c, "surprised", 1); hop(c, 1); say(c, pick(["えっ！","ほんと？","！？"]), 1); }
      else if (k === "nod"){ react(c, "nod"); say(c, pick(["うんうん","たしかに","だね"]), 1); }
      else if (k === "love"){ setEmo(c, "love", 1.4); spawn(c, "heart", 2); }
      else if (k === "angry"){ setEmo(c, "angry", 1.2); spawn(c, "smoke", 2, { y:-.9 }); say(c, pick(["むっ","はぁ？"]), 1); }
      else if (k === "shy"){ setEmo(c, "shy", 1.4); }
      else if (k === "smug"){ setEmo(c, "smug", 1.2); say(c, "ふふん", 1); }
      else setEmo(c, "happy", 1.2);
      c.talk = .4; Sfx.play("chirp", { args:[V(c), 1], ambient:true });
      break;
    }
    case "family": setEmo(c, "love", 1.6); spawn(c, "heart", 2); say(c, pick(["♡","なかま！","えへへ"]), 1.2); break;
    case "dressup": setEmo(c, "proud", 1.6); spawn(c, "star", 6); say(c, pick(["にあう？","おしゃれ！","きらーん"]), 1.4); Sfx.play("sparkle"); break;
    case "welcomeBack": setEmo(c, "happy", 1.6); hop(c, 2); say(c, "おかえり！", 1.4); spawn(c, "star", 4); Sfx.play("sparkle"); break;
  }
}

function idle(c){
  const a = pick(c.P.idles);
  const amb = { ambient:true };
  switch (a){
    case "hop": hop(c, 2.2); Sfx.play("boing", { ...amb, args:[V(c)] }); break;
    case "spin": c.rotV += 16; Sfx.play("whee", { ...amb, args:[V(c)] }); break;
    case "sparkle": spawn(c, "star", 4); Sfx.play("sparkle", amb); break;
    case "sing": setEmo(c, "sing", 2.2); for (let i = 0; i < 3; i++) setTimeout(() => spawn(c, "note", 1, { x:.5, y:-.8, a:-1.2, sp:.6 }), i * 450); Sfx.play("hum", { ...amb, args:[V(c)] }); break;
    case "blush": setEmo(c, "shy", 1.8); break;
    case "lookaway": lookAt(c, Math.random() < .5 ? -1 : 1, .4, 1.8); break;
    case "smirk": setEmo(c, "smug", 1.5); break;
    case "wink": setEmo(c, "wink", .7); break;
    case "yawn": setEmo(c, "yawn", 1.5); Sfx.play("yawn", { ...amb, args:[V(c)] }); break;
    case "doze": setEmo(c, "sleepy", 3); spawn(c, "zzz", 1, { x:.6, y:-.9, a:-1, sp:.3 }); break;
    case "huff": setEmo(c, "angry", 1.2); spawn(c, "smoke", 3, { y:-.9 }); Sfx.play("huff", amb); break;
    case "grumble": setEmo(c, "grumpy", 1.5); say(c, pick(["むー","ぶつぶつ…","はぁ"]), 1.2); break;
    case "tongue": setEmo(c, "tongue", 1.3); break;
    case "wiggle": c.rotV += 9; squash(c, 2); break;
    case "dizzy": setEmo(c, "dizzy", 1.3); c.rotV += 8; break;
    case "love": setEmo(c, "love", 1.6); spawn(c, "heart", 2); break;
  }
}

function update(c, dt, env){
  c.t += dt;
  c.sqV += (-c.sq * 170 - c.sqV * 11) * dt; c.sq = clamp(c.sq + c.sqV * dt, -.35, .35);
  if (c.hop > 0 || c.hopV > 0){
    c.hopV -= 9.5 * dt; c.hop += c.hopV * dt;
    if (c.hop <= 0){ if (c.hopV < -1.2) c.sqV += -c.hopV * 1.4; c.hop = 0; c.hopV = 0; }
  }
  const dizzyWob = c.emo === "dizzy" ? Math.sin(c.t * 9) * .25 : 0;
  c.rotV += (-(c.rot - c.face.tilt - dizzyWob) * 55 - c.rotV * 7) * dt; c.rot += c.rotV * dt;
  if (c.born < 1) c.born = Math.min(1, c.born + dt * 1.5);
  // blinking (sometimes a double blink)
  if (c.t > c.blinkAt){ c.blink = 1; c.blinkAt = c.t + (Math.random() < .2 ? .22 : rand(...c.P.blink)); }
  c.blink = Math.max(0, c.blink - dt * 7);
  // gaze: what the page points at, else an idle glance
  if (c.t > c.lookUntil){
    if (env.look){ const d = Math.hypot(env.look.x, env.look.y) || 1; c.lookT = { x:env.look.x / d, y:env.look.y / d }; }
    else if (c.t > c.glanceAt){ c.lookT = Math.random() < .35 ? { x:0, y:0 } : { x:rand(-1, 1), y:rand(-.6, .6) }; c.glanceAt = c.t + rand(1.2, 4); }
  }
  const lk = Math.min(1, dt * 7); c.look.x += (c.lookT.x - c.look.x) * lk; c.look.y += (c.lookT.y - c.look.y) * lk;
  if (c.emo !== "neutral" && c.t > c.emoUntil) c.emo = c.asleep ? "sleepy" : "neutral";
  c.shake = Math.max(0, c.shake - dt * 1.8);
  c.talk = Math.max(0, c.talk - dt); c.chomp = Math.max(0, c.chomp - dt);
  if (c.bubble && c.t - c.bubble.t0 > c.bubble.dur) c.bubble = null;
  // ambient particles by mood
  c.fxClock -= dt;
  if (c.fxClock <= 0){
    c.fxClock = .35;
    if (c.asleep && Math.random() < .35) spawn(c, "zzz", 1, { x:.55, y:-.85, a:-1.1, sp:.25, life:2 });
    if (c.emo === "cry") spawn(c, "tear", 2, { x:Math.random() < .5 ? -.3 : .3, y:-.05, a:Math.PI / 2, sp:.5, g:2.5, life:.8 });
    if (c.emo === "love" && Math.random() < .4) spawn(c, "heart", 1);
    if (c.emo === "scared" && Math.random() < .4) spawn(c, "sweat", 1, { x:.7, y:-.6, a:-.3, sp:.3, g:1.5 });
  }
  for (const p of c.fx){ p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.rot += p.vr * dt; p.life -= dt; }
  if (c.fx.length) c.fx = c.fx.filter(p => p.life > 0);
  if (!c.asleep && env.awake && c.t > c.nextIdle){ c.nextIdle = c.t + rand(6, 13) / c.P.chat; if (c.emo === "neutral") idle(c); }
}

/* ---------- drawing ---------- */
function bodyPath(ctx, c, R){
  const [ax, ay, egg] = BODY[c.face.body];
  const N = 30; ctx.beginPath();
  for (let i = 0; i <= N; i++){
    const th = i / N * TAU, cs = Math.cos(th), sn = Math.sin(th);
    const k = 1 + .028 * Math.sin(3 * th + c.t * 1.7 * c.face.wob) + .016 * Math.sin(5 * th - c.t * 1.1);
    const ry = ay * (sn > 0 ? 1 + egg : 1 - egg * .6);
    const px = cs * ax * R * k, py = sn * ry * R * k;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
}
function faceParts(c){
  let eyes = c.face.eye, mouth = c.face.mouth, brows = c.face.brows ? "plain" : null, cheeks = c.face.cheeks ? .35 : 0, extra = null;
  switch (c.emo){
    case "happy": eyes = "arc"; mouth = "bigsmile"; cheeks = .5; break;
    case "laugh": eyes = "squint"; mouth = "open"; cheeks = .55; break;
    case "excited": eyes = "sparkle"; mouth = "open"; cheeks = .4; break;
    case "surprised": eyes = "wide"; mouth = "o"; brows = "up"; break;
    case "scared": eyes = "wide"; mouth = "wavy"; brows = "worried"; extra = "sweat"; break;
    case "sad": eyes = "sad"; mouth = "frown"; brows = "worried"; break;
    case "cry": eyes = "cry"; mouth = "wail"; brows = "worried"; break;
    case "love": eyes = "heart"; mouth = "cat"; cheeks = .6; break;
    case "angry": brows = "angry"; mouth = "grit"; extra = "anger"; break;
    case "grumpy": brows = "angry"; mouth = "frown"; eyes = "half"; break;
    case "sleepy": eyes = "line"; mouth = "small"; break;
    case "yawn": eyes = "line"; mouth = "yawn"; break;
    case "dizzy": eyes = "x"; mouth = "wavy"; break;
    case "smug": eyes = "half"; mouth = "smirk"; break;
    case "wink": eyes = "wink"; mouth = "bigsmile"; cheeks = .45; break;
    case "nervous": mouth = "wavy"; brows = "worried"; extra = "sweat"; break;
    case "shy": mouth = "small"; cheeks = .85; break;
    case "tongue": eyes = "squint"; mouth = "tongue"; break;
    case "proud": eyes = "arc"; mouth = "bigsmile"; cheeks = .5; break;
    case "thinking": mouth = "flat"; brows = "up"; break;
    case "sing": eyes = "arc"; mouth = Math.sin(c.t * 10) > 0 ? "o" : "small"; break;
  }
  if (c.blink > .5 && ["dot","oval","lash","tall","white","half","sparkle","sad"].includes(eyes)) eyes = "closed";
  if (c.chomp > 0) mouth = Math.floor(c.chomp * 9) % 2 ? "open" : "flat";
  else if (c.talk > 0) mouth = Math.floor(c.talk * 12) % 2 ? "o" : "small";
  return { eyes, mouth, brows, cheeks, extra };
}
function heartPath(ctx, x, y, s){
  ctx.beginPath(); ctx.moveTo(x, y + s * .35);
  ctx.bezierCurveTo(x - s, y - s * .35, x - s * .45, y - s, x, y - s * .45);
  ctx.bezierCurveTo(x + s * .45, y - s, x + s, y - s * .35, x, y + s * .35); ctx.closePath();
}
function drawEye(ctx, kind, x, y, er, lx, ly, side, c){
  ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineCap = "round"; ctx.lineWidth = Math.max(1.4, er * .5);
  const dot = (rx, ry) => { ctx.beginPath(); ctx.ellipse(x + lx * er * .5, y + ly * er * .4, rx, ry, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x + lx * er * .5 - rx * .35, y + ly * er * .4 - ry * .4, Math.max(.8, rx * .32), 0, TAU); ctx.fill(); ctx.fillStyle = INK; };
  switch (kind){
    case "dot": dot(er, er); break;
    case "oval": dot(er * .8, er * 1.25); break;
    case "tall": dot(er * .65, er * 1.5); break;
    case "lash": dot(er, er); ctx.beginPath(); ctx.moveTo(x + side * er * .8, y - er * .7); ctx.lineTo(x + side * er * 1.5, y - er * 1.3); ctx.stroke(); break;
    case "white": case "wide": {
      const wr = kind === "wide" ? er * 1.7 : er * 1.4;
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, wr, 0, TAU); ctx.fill(); ctx.lineWidth = Math.max(1, er * .25); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + lx * wr * .45, y + ly * wr * .4, kind === "wide" ? er * .55 : er * .8, 0, TAU); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x + lx * wr * .45 - er * .25, y + ly * wr * .4 - er * .25, er * .22, 0, TAU); ctx.fill();
      break;
    }
    case "half": ctx.beginPath(); ctx.arc(x + lx * er * .4, y, er, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - er * 1.2, y); ctx.lineTo(x + er * 1.2, y); ctx.stroke(); break;
    case "closed": case "line": ctx.beginPath(); ctx.moveTo(x - er, y + er * .2); ctx.quadraticCurveTo(x, y + er * .7, x + er, y + er * .2); ctx.stroke(); break;
    case "arc": ctx.beginPath(); ctx.moveTo(x - er * 1.1, y + er * .4); ctx.quadraticCurveTo(x, y - er * 1.1, x + er * 1.1, y + er * .4); ctx.stroke(); break;
    case "squint": ctx.beginPath(); ctx.moveTo(x - side * er * 1.1, y - er * .8); ctx.lineTo(x + side * er * .9, y); ctx.lineTo(x - side * er * 1.1, y + er * .8); ctx.stroke(); break;
    case "sparkle": {
      ctx.beginPath(); ctx.arc(x + lx * er * .4, y + ly * er * .3, er * 1.25, 0, TAU); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x - er * .4, y - er * .45, er * .45, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(x + er * .45, y + er * .45, er * .22, 0, TAU); ctx.fill(); break;
    }
    case "sad": dot(er * .9, er * .9); break;
    case "cry": ctx.beginPath(); ctx.moveTo(x - er, y - er * .2); ctx.quadraticCurveTo(x, y + er * .8, x + er, y - er * .2); ctx.stroke(); break;
    case "heart": ctx.fillStyle = "#ff3d7f"; heartPath(ctx, x, y + er * .2, er * 1.5); ctx.fill(); break;
    case "x": ctx.beginPath(); ctx.moveTo(x - er, y - er); ctx.lineTo(x + er, y + er); ctx.moveTo(x + er, y - er); ctx.lineTo(x - er, y + er); ctx.stroke(); break;
    case "wink": if (side < 0) drawEye(ctx, "arc", x, y, er, lx, ly, side, c); else dot(er, er); break;
  }
}
function drawMouth(ctx, kind, x, y, R){
  const w = R * .3, lw = Math.max(1.5, R * .065);
  ctx.strokeStyle = INK; ctx.fillStyle = INK; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round";
  const tongue = (cx, cy, rr) => { ctx.fillStyle = "#ff7aa0"; ctx.beginPath(); ctx.ellipse(cx, cy, rr, rr * .6, 0, 0, TAU); ctx.fill(); ctx.fillStyle = INK; };
  switch (kind){
    case "smile": ctx.beginPath(); ctx.moveTo(x - w * .8, y); ctx.quadraticCurveTo(x, y + w * .8, x + w * .8, y); ctx.stroke(); break;
    case "small": ctx.beginPath(); ctx.moveTo(x - w * .35, y); ctx.quadraticCurveTo(x, y + w * .35, x + w * .35, y); ctx.stroke(); break;
    case "bigsmile": case "grin": {
      ctx.save(); ctx.beginPath(); ctx.moveTo(x - w, y - w * .15); ctx.quadraticCurveTo(x, y - w * .05, x + w, y - w * .15); ctx.quadraticCurveTo(x + w * .8, y + w * 1.15, x, y + w * 1.1); ctx.quadraticCurveTo(x - w * .8, y + w * 1.15, x - w, y - w * .15); ctx.closePath();
      ctx.fillStyle = "#3b1626"; ctx.fill(); ctx.clip(); tongue(x, y + w * .95, w * .55);
      if (kind === "grin"){ ctx.fillStyle = "#fff"; ctx.fillRect(x - w * .7, y - w * .3, w * 1.4, w * .3); }
      ctx.restore(); ctx.stroke(); break;
    }
    case "toothy": ctx.beginPath(); ctx.moveTo(x - w * .8, y); ctx.quadraticCurveTo(x, y + w * .8, x + w * .8, y); ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.fillRect(x - w * .15, y + w * .3, w * .28, w * .3); ctx.strokeRect(x - w * .15, y + w * .3, w * .28, w * .3); break;
    case "open": { ctx.beginPath(); ctx.ellipse(x, y + w * .3, w * .7, w * .6, 0, 0, TAU); ctx.fillStyle = "#3b1626"; ctx.fill(); ctx.save(); ctx.clip(); tongue(x, y + w * .75, w * .45); ctx.restore(); ctx.stroke(); break; }
    case "o": ctx.beginPath(); ctx.ellipse(x, y + w * .2, w * .28, w * .34, 0, 0, TAU); ctx.fillStyle = "#3b1626"; ctx.fill(); ctx.stroke(); break;
    case "yawn": ctx.beginPath(); ctx.ellipse(x, y + w * .35, w * .4, w * .7, 0, 0, TAU); ctx.fillStyle = "#3b1626"; ctx.fill(); ctx.stroke(); break;
    case "cat": ctx.beginPath(); ctx.moveTo(x - w * .6, y); ctx.quadraticCurveTo(x - w * .3, y + w * .45, x, y + w * .05); ctx.quadraticCurveTo(x + w * .3, y + w * .45, x + w * .6, y); ctx.stroke(); break;
    case "flat": ctx.beginPath(); ctx.moveTo(x - w * .5, y + w * .2); ctx.lineTo(x + w * .5, y + w * .2); ctx.stroke(); break;
    case "frown": ctx.beginPath(); ctx.moveTo(x - w * .6, y + w * .45); ctx.quadraticCurveTo(x, y - w * .15, x + w * .6, y + w * .45); ctx.stroke(); break;
    case "wavy": ctx.beginPath(); for (let i = 0; i <= 12; i++){ const px = x - w * .7 + i / 12 * w * 1.4, py = y + w * .2 + Math.sin(i / 12 * TAU * 1.5) * w * .14; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); break;
    case "wail": ctx.beginPath(); ctx.moveTo(x - w * .6, y + w * .6); ctx.quadraticCurveTo(x, y - w * .35, x + w * .6, y + w * .6); ctx.closePath(); ctx.fillStyle = "#3b1626"; ctx.fill(); ctx.stroke(); break;
    case "grit": ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.rect(x - w * .6, y, w * 1.2, w * .45); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - w * .6, y + w * .22); ctx.lineTo(x + w * .6, y + w * .22); for (let i = -1; i <= 1; i++){ ctx.moveTo(x + i * w * .3, y); ctx.lineTo(x + i * w * .3, y + w * .45); } ctx.lineWidth = lw * .6; ctx.stroke(); break;
    case "smirk": ctx.beginPath(); ctx.moveTo(x - w * .5, y + w * .25); ctx.quadraticCurveTo(x + w * .2, y + w * .4, x + w * .6, y - w * .05); ctx.stroke(); break;
    case "tongue": ctx.beginPath(); ctx.moveTo(x - w * .7, y); ctx.quadraticCurveTo(x, y + w * .6, x + w * .7, y); ctx.stroke();
      ctx.fillStyle = "#ff7aa0"; ctx.beginPath(); ctx.ellipse(x + w * .15, y + w * .5, w * .25, w * .32, .2, 0, TAU); ctx.fill(); ctx.lineWidth = lw * .7; ctx.stroke(); break;
  }
}
function drawFace(ctx, c, R){
  const f = c.face, p = faceParts(c);
  const lx = c.look.x, ly = c.look.y;
  const fx = lx * R * .1, fy = ly * R * .07;
  const er = f.eyeR * R, ex = f.gap * R, ey = f.eyeY * R + fy;
  // cheeks
  if (p.cheeks){ ctx.fillStyle = `rgba(255,105,150,${p.cheeks})`;
    for (const s of [-1, 1]){ ctx.beginPath(); ctx.ellipse(fx + s * ex * 1.35, ey + R * .24, R * .13, R * .08, 0, 0, TAU); ctx.fill(); } }
  for (const s of [-1, 1]) drawEye(ctx, p.eyes, fx + s * ex, ey, er, lx, ly, s, c);
  // brows
  if (p.brows){
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, R * .07); ctx.lineCap = "round";
    for (const s of [-1, 1]){
      const bx = fx + s * ex, by = ey - er * 2.1 - (p.brows === "up" ? er * .6 : 0);
      const inner = p.brows === "angry" ? er * .7 : p.brows === "worried" ? -er * .6 : 0;
      ctx.beginPath(); ctx.moveTo(bx - s * er * 1.1, by - inner * .2); ctx.lineTo(bx + s * er * 1.1, by + inner); ctx.stroke();
    }
  }
  drawMouth(ctx, p.mouth, fx * .8, R * .24 + fy, R);
  if (p.extra === "sweat"){ ctx.fillStyle = "#8fd3ff"; ctx.beginPath(); ctx.moveTo(R * .72, -R * .62); ctx.quadraticCurveTo(R * .92, -R * .3, R * .72, -R * .24); ctx.quadraticCurveTo(R * .52, -R * .3, R * .72, -R * .62); ctx.fill(); }
  if (p.extra === "anger"){
    ctx.strokeStyle = "#ff3355"; ctx.lineWidth = Math.max(1.5, R * .07); const ax = R * .55, ay = -R * .72, s = R * .14;
    ctx.beginPath(); for (const [dx, dy] of [[-1,-1],[1,-1],[1,1],[-1,1]]){ ctx.moveTo(ax + dx * s * .3, ay + dy * s); ctx.quadraticCurveTo(ax + dx * s * .3, ay + dy * s * .3, ax + dx * s, ay + dy * s * .3); } ctx.stroke();
  }
}
function drawParticle(ctx, p, x, y, R){
  const a = clamp(p.life / p.max * 1.6, 0, 1); ctx.globalAlpha *= a;
  const px = x + p.x * R, py = y + p.y * R, s = R * .2 * p.s;
  switch (p.kind){
    case "heart": ctx.fillStyle = "#ff5f9e"; heartPath(ctx, px, py, s * 1.2); ctx.fill(); break;
    case "star": { ctx.fillStyle = "#ffe066"; ctx.save(); ctx.translate(px, py); ctx.rotate(p.rot); ctx.beginPath();
      for (let i = 0; i < 8; i++){ const rr = i % 2 ? s * .35 : s; const th = i / 8 * TAU; ctx.lineTo(Math.cos(th) * rr, Math.sin(th) * rr); } ctx.closePath(); ctx.fill(); ctx.restore(); break; }
    case "note": ctx.fillStyle = "#fff"; ctx.font = `700 ${Math.max(10, s * 3)}px system-ui`; ctx.textAlign = "center"; ctx.fillText(Math.random() < .5 ? "♪" : "♫", px, py); break;
    case "zzz": ctx.fillStyle = "#cfd8ff"; ctx.font = `800 ${Math.max(9, s * (2.2 + (1 - p.life / p.max) * 1.5))}px system-ui`; ctx.textAlign = "center"; ctx.fillText("z", px, py); break;
    case "sweat": case "tear": ctx.fillStyle = p.kind === "tear" ? "#5fb8ff" : "#9bdcff"; ctx.beginPath(); ctx.moveTo(px, py - s);
      ctx.quadraticCurveTo(px + s * .7, py + s * .2, px, py + s * .5); ctx.quadraticCurveTo(px - s * .7, py + s * .2, px, py - s); ctx.fill(); break;
    case "smoke": ctx.fillStyle = "rgba(220,220,235,.7)"; ctx.beginPath(); ctx.arc(px, py, s * (1.3 - p.life / p.max * .6), 0, TAU); ctx.fill(); break;
    case "confetti": ctx.fillStyle = `hsl(${p.hue},90%,65%)`; ctx.save(); ctx.translate(px, py); ctx.rotate(p.rot); ctx.fillRect(-s * .5, -s * .25, s, s * .5); ctx.restore(); break;
  }
}
function roundRect(ctx, x, y, w, h, r){ ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

/* draws one character centred at (x,y) with radius r in screen px */
function draw(ctx, c, x, y, r, opt = {}){
  const born = c.born >= 1 ? 1 : Math.max(0, easeOutBack(c.born));
  if (born <= .02) return;
  const R = r * born;
  const [ax, ay] = BODY[c.face.body];
  const hopPx = c.hop * R * .9;
  const shake = c.shake > 0 ? Math.sin(c.t * 70) * c.shake * R * .07 : 0;
  const breathe = Math.sin(c.t * (c.persona === "sleepy" || c.asleep ? 1.3 : 2.3)) * .025;
  const sx = 1 + c.sq - breathe * .5, sy = 1 - c.sq + breathe;
  const col = c.color;
  // soft aura + ground shadow
  const aura = ctx.createRadialGradient(x, y, R * .4, x, y, R * 2.3);
  aura.addColorStop(0, col + "40"); aura.addColorStop(1, col + "00");
  ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(x, y, R * 2.3, 0, TAU); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath();
  ctx.ellipse(x, y + ay * R * 1.05, ax * R * .8 * (1 - Math.min(.45, c.hop * .25)), R * .14, 0, 0, TAU); ctx.fill();
  if (R < 7){ ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y - hopPx, R, 0, TAU); ctx.fill(); return; }
  ctx.save();
  ctx.translate(x + shake, y - hopPx + ay * R * .05); ctx.rotate(c.rot); ctx.scale(sx, sy); ctx.translate(0, -ay * R * .05);
  bodyPath(ctx, c, R);
  const g = ctx.createLinearGradient(0, -ay * R, 0, ay * R);
  g.addColorStop(0, shade(col, .13)); g.addColorStop(.55, col); g.addColorStop(1, shade(col, -.14));
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = Math.max(1.5, R * .075); ctx.strokeStyle = shade(col, -.3); ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.ellipse(-ax * R * .4, -ay * R * .52, R * .22, R * .11, -.6, 0, TAU); ctx.fill();
  if (R >= 10) drawFace(ctx, c, R);
  else { ctx.fillStyle = INK; for (const s of [-1, 1]){ ctx.beginPath(); ctx.arc(s * R * .3, -R * .1, R * .12, 0, TAU); ctx.fill(); } }
  ctx.restore();
  // particles
  ctx.save();
  for (const p of c.fx){ ctx.save(); drawParticle(ctx, p, x, y - hopPx, R); ctx.restore(); }
  if (c.emo === "dizzy") for (let i = 0; i < 3; i++){ const th = c.t * 5 + i * TAU / 3; ctx.fillStyle = "#ffe066"; ctx.beginPath(); ctx.arc(x + Math.cos(th) * R * .8, y - hopPx - ay * R * 1.05 + Math.sin(th) * R * .2, Math.max(1.5, R * .07), 0, TAU); ctx.fill(); }
  ctx.restore();
  // speech bubble
  if (c.bubble && R >= 9){
    const k = Math.min(1, (c.t - c.bubble.t0) / .18), sc = easeOutBack(k);
    const fs = clamp(R * .42, 11, 15);
    ctx.save(); ctx.font = `700 ${fs}px "Zen Maru Gothic", system-ui, sans-serif`;
    const tw = ctx.measureText(c.bubble.text).width, bw = tw + fs * 1.1, bh = fs * 1.75;
    const bx = x + R * .35, by = y - hopPx - ay * R - bh - 8;
    ctx.translate(bx, by + bh); ctx.scale(sc, sc); ctx.translate(-bx, -(by + bh));
    ctx.fillStyle = "#fff"; ctx.strokeStyle = INK; ctx.lineWidth = 2;
    roundRect(ctx, bx - bw * .2, by, bw, bh, bh / 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx, by + bh - 1); ctx.lineTo(bx - fs * .2, by + bh + fs * .5); ctx.lineTo(bx + fs * .45, by + bh - 1); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(bx, by + bh); ctx.lineTo(bx - fs * .2, by + bh + fs * .5); ctx.lineTo(bx + fs * .45, by + bh); ctx.stroke();
    ctx.fillStyle = INK; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(c.bubble.text, bx - bw * .2 + fs * .55, by + bh / 2 + 1);
    ctx.restore();
  }
}
const bodyBottom = (c, r) => BODY[c.face.body][1] * r * 1.05;

window.Chara = { create, update, draw, react, idle, lookAt, say, Sfx, familyColor, shade, bodyBottom, PERSONAS };
})();
