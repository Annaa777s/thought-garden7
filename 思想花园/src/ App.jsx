import React, { useState, useRef, useEffect, useCallback } from 'react';

const COZE_API_KEY = "pat_PqUvoRVzL3knr4WkvxZrsLkAPBnN4bCDIWgfnv16qLgW75VlbRJYvJVJh0eyItaR";
const COZE_BOT_ID = "7642355853001490474";

const PACKS = {
  general: { label: "自由思考", icon: "✨", qs: [
    { id: "core", q: "你现在脑子里最大的一团东西是什么？", ph: "可以是一个问题、一种感受……" },
    { id: "why", q: "它为什么缠着你？", ph: "是做不了决定，还是有感受没处放？" },
    { id: "tension", q: "有没有两个你都认同但互相矛盾的想法？", ph: "比如「我知道应该…但又觉得…」" },
    { id: "unsaid", q: "有没有什么你一直没说出口的？", ph: "没有也没关系。" },
    { id: "ifclear", q: "如果此刻突然想通了，你会做什么？", ph: "不用管现不现实……" },
  ]},
  career: { label: "职业抉择", icon: "⚖️", qs: [
    { id: "core", q: "你现在对工作最大的不满是什么？", ph: "不用客气……" },
    { id: "why", q: "如果钱不是问题，你会做什么？", ph: "让自己想一想……" },
    { id: "tension", q: "「应该做的」和「想做的」之间差多大？", ph: "试着描述……" },
    { id: "unsaid", q: "有没有什么你一直没对同事或老板说的？", ph: "可以在这里说。" },
    { id: "ifclear", q: "三年后你希望自己在做什么？", ph: "具体一点……" },
  ]},
  relation: { label: "关系困惑", icon: "🌱", qs: [
    { id: "core", q: "现在让你最纠结的一段关系是哪段？", ph: "可以是任何人……" },
    { id: "why", q: "在这段关系里，你最害怕的是什么？", ph: "是失去，还是被看见？" },
    { id: "tension", q: "你想要的和对方想要的，在哪里矛盾？", ph: "试着写出来……" },
    { id: "unsaid", q: "有没有什么话你一直想对这个人说但没说？", ph: "写在这里……" },
    { id: "ifclear", q: "如果这段关系能变成理想的样子，是什么样？", ph: "具体描述……" },
  ]},
  self: { label: "自我认知", icon: "🌊", qs: [
    { id: "core", q: "你最近对自己最大的困惑是什么？", ph: "不用想清楚，写下来……" },
    { id: "why", q: "你觉得自己最不被理解的部分是什么？", ph: "试着说说……" },
    { id: "tension", q: "「别人眼中的我」和「我知道的我」差在哪？", ph: "这个差距里藏着什么？" },
    { id: "unsaid", q: "有没有什么你不愿承认的关于自己的事？", ph: "没有也没关系。" },
    { id: "ifclear", q: "如果能完全接纳自己，生活会有什么不同？", ph: "想象一下……" },
  ]},
};

const LOCAL_BOOKS = [
  { kw: ["自由","选择","责任","意义","存在"], t: "《存在与虚无》", a: "萨特", n: "焦虑本身就是自由的代价。" },
  { kw: ["孤独","关系","爱","被爱","亲密","信任"], t: "《爱的艺术》", a: "弗洛姆", n: "爱不是感觉，而是能力。" },
];

const LOCAL_POEMS = [
  { kw: ["迷茫","不知道","方向"], l: "黑夜给了我黑色的眼睛，我却用它寻找光明。", a: "顾城《一代人》" },
];

const MOODS = [
  { moods: ["迷茫","不知道","方向"], movie: { t: "《心灵奇旅》", n: "皮克斯用一个简单的问题问你：你的火花是什么？" }, music: { t: "《曾经我也想过一了百了》", n: "中岛美嘉的歌，适合所有觉得撑不下去的时刻。" } },
];

const PLANT_TYPES = {
  general: { name: "蒲公英", emoji: "🌼", stages: ["🌱", "🌿", "🌾", "🌼"], desc: "随风飘的思考，去哪都可以" },
  career: { name: "向日葵", emoji: "🌻", stages: ["🌱", "🌿", "🌾", "🌻"], desc: "朝着你想要的方向慢慢转" },
  relation: { name: "玉兰", emoji: "🪷", stages: ["🌱", "🌿", "🌾", "🪷"], desc: "温柔但有力量的连接" },
  self: { name: "荷花", emoji: "🪷", stages: ["🌱", "🌿", "🌾", "🪷"], desc: "出淤泥也没关系，你就是你" },
  anxiety: { name: "薰衣草", emoji: "💜", stages: ["🌱", "🌿", "🌾", "💜"], desc: "把焦虑揉成紫色的香" },
  lost: { name: "小雏菊", emoji: "🌼", stages: ["🌱", "🌿", "🌾", "🌼"], desc: "迷茫也没关系，慢慢找方向" },
  daily: { name: "满天星", emoji: "✨", stages: ["🌱", "🌿", "🌾", "✨"], desc: "细碎的小事，也是星星" },
  repair: { name: "风信子", emoji: "💐", stages: ["🌱", "🌿", "🌾", "💐"], desc: "修复的过程，本身就是开花" },
  growth: { name: "四叶草", emoji: "🍀", stages: ["🌱", "🌿", "🌾", "🍀"], desc: "你已经在成长了，这就是幸运" },
  rose: { name: "玫瑰", emoji: "🌹", stages: ["🌱", "🌿", "🌾", "🌹"], desc: "爱和心动都值得被好好藏起来" },
  cherry: { name: "樱花", emoji: "🌸", stages: ["🌱", "🌿", "🌾", "🌸"], desc: "落下的瞬间，也是新的开始呀" },
  tulip: { name: "郁金香", emoji: "🌷", stages: ["🌱", "🌿", "🌾", "🌷"], desc: "你本身就是值得被爱的存在" },
  jasmine: { name: "茉莉", emoji: "🤍", stages: ["🌱", "🌿", "🌾", "🤍"], desc: "平静下来，你想要的会慢慢来" },
  cactus: { name: "仙人掌", emoji: "🌵", stages: ["🌱", "🌿", "🌾", "🌵"], desc: "有刺也没关系，你可以保护自己" },
  bluebell: { name: "风铃草", emoji: "💙", stages: ["🌱", "🌿", "🌾", "💙"], desc: "想念的风，会吹到你想的人那里" },
};

function matchFlowerType(answers, packKey) {
  const text = Object.values(answers).filter(Boolean).join(" ");
  const rules = [
    { key: "rose", kw: ["喜欢","爱","心动","恋爱","crush","男朋友","女朋友","暗恋","在一起"] },
    { key: "cherry", kw: ["告别","再见","分手","遗憾","离开","结束","失去","毕业了"] },
    { key: "tulip", kw: ["自信","值得","自我价值","我很好","接纳自己","爱自己","我配"] },
    { key: "jasmine", kw: ["平静","和解","放下","没关系","慢慢来","算了","就这样吧"] },
    { key: "cactus", kw: ["愤怒","生气","边界","凭什么","不公平","讨厌","不想妥协","凭啥"] },
    { key: "bluebell", kw: ["想念","思念","想你","忘不了","放不下","怀念","好久不见"] },
    { key: "anxiety", kw: ["焦虑","害怕","不安","压力","崩溃","慌","担心","紧张"] },
    { key: "lost", kw: ["迷茫","不知道","找不到","方向","困惑","怎么办","选哪个"] },
    { key: "daily", kw: ["今天","刚才","刚刚","小事","随便","记录","今天吃什么"] },
    { key: "repair", kw: ["对不起","原谅","和解","后悔","遗憾","错过","抱歉"] },
    { key: "growth", kw: ["加油","努力","成长","改变","突破","想要变成","我要"] },
  ];
  for (let rule of rules) {
    if (rule.kw.some(k => text.includes(k))) return rule.key;
  }
  return packKey;
}

function formatTime(timestamp) {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "刚刚";
  if (minutes < 60) return `${minutes}分钟前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}小时前`;
  const days = Math.floor(hours / 24);
  return `${days}天前`;
}

async function loadGarden() {
  try {
    const r = await localStorage.getItem("garden-data");
    return r ? JSON.parse(r) : { seeds: [], totalThoughts: 0, liked: [] };
  } catch(e) {
    return { seeds: [], totalThoughts: 0, liked: [] };
  }
}

async function saveGarden(garden) {
  try {
    await localStorage.setItem("garden-data", JSON.stringify(garden));
  } catch(e) {}
}

async function plantSeed(packKey, answers, isPublic = false) {
  const garden = await loadGarden();
  const flowerType = matchFlowerType(answers, packKey);
  const core = answers.core?.trim()?.slice(0, 30) || "";
  
  garden.seeds.push({
    type: flowerType, planted: new Date().toISOString(), core, waterings: 1, isPublic,
  });
  garden.totalThoughts += 1;
  
  if (isPublic && core) {
    await fetch("/api/garden", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ core, type: flowerType }),
    });
  }
  await saveGarden(garden);
  return garden;
}

function getStage(waterings) {
  if (waterings >= 5) return 3;
  if (waterings >= 3) return 2;
  if (waterings >= 2) return 1;
  return 0;
}

async function callAI(answers) {
  const text = Object.values(answers).filter(Boolean).join("\n");
  if (text.trim().length < 10) return null;
  try {
    const res = await fetch("https://api.coze.cn/open_api/v2/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${COZE_API_KEY}` },
      body: JSON.stringify({
        bot_id: COZE_BOT_ID, user: "thought-garden-user",
        query: `用户的思考内容：\n${text}\n\n请按以下铁律推荐：1.只推荐真实存在的书籍、电影、歌曲、诗句，绝对不能编造不存在的内容；2.书籍2本，电影1部，歌曲1首，诗句1句；3.推荐语每句不超过25字，像朋友说的话；4.输出严格按JSON格式：{"books":[{"title":"","author":"","note":""}],"movie":{"title":"","note":""},"music":{"title":"","artist":"","note":""},"poem":{"content":"","author":""}}`,
        stream: false,
      }),
    });
    const data = await res.json();
    return JSON.parse(data.messages?.[0]?.content || "{}");
  } catch(e) {
    return null;
  }
}

function getLocalFallback(answers) {
  const t = Object.values(answers).filter(Boolean).join(" ");
  if (t.trim().length < 5) return null;
  const books = LOCAL_BOOKS.map(b => ({...b, s: b.kw.filter(k => t.includes(k)).length})).sort((a,b) => b.s - a.s).filter(r => r.s > 0).slice(0, 2);
  const poem = LOCAL_POEMS.map(p => ({...p, s: p.kw.filter(k => t.includes(k)).length})).sort((a,b) => b.s - a.s).filter(r => r.s > 0)[0];
  const mood = MOODS.map(m => ({...m, s: m.moods.filter(k => t.includes(k)).length})).sort((a,b) => b.s - a.s).filter(r => r.s > 0)[0];
  if (!books.length && !poem && !mood) return null;
  return {
    books: books.map(b => ({ title: b.t, author: b.a, note: b.n })),
    movie: mood?.movie, music: mood?.music,
    poem: poem ? { content: poem.l, author: poem.a } : null,
  };
}

function analyze(answers) {
  const S = [], a = answers;
  if(a.core?.trim()) {
    const p = a.core.trim().slice(0, 60) + (a.core.trim().length > 60 ? "……" : "");
    S.push({ t: "你在想的核心", b: `你写下的起点是：「${p}」` });
  }
  if(a.why?.trim()) {
    const d = /决定|选择|要不要|该不该|怎么办/.test(a.why);
    const e = /感受|感觉|难过|焦虑|害怕|愤怒|不安|委屈|孤独|累|痛/.test(a.why);
    let x;
    if(d && e) x = "同时卡在判断和情绪两层。有时以为在做决定，其实在处理情绪。试着分开看。";
    else if(d) x = "主要是判断问题。是缺信息，还是信息够了只是不想面对答案？";
    else if(e) x = "情绪很重。情绪本身是信号，你写的感受在告诉你什么？";
    else x = "再问自己：是还没想清楚，还是想清楚了但不愿接受？";
    S.push({ t: "它为什么重要", b: x });
  }
  if(a.tension?.trim()) {
    if(/^没有$|^没$|^无$|^不知道/.test(a.tension.trim())) {
      S.push({ t: "关于矛盾", b: "可能想得清楚只缺力气，也可能矛盾藏得很深。" });
    } else {
      const p = a.tension.trim().slice(0, 80) + (a.tension.trim().length > 80 ? "……" : "");
      S.push({ t: "你内心的张力", b: `矛盾：「${p}」\n\n矛盾不一定要解决，有时只需要被承认。` });
    }
  }
  if(a.unsaid?.trim() && !/^没有$|^没$|^无$/.test(a.unsaid.trim())) {
    S.push({ t: "水面之下", b: "你写下了平时不说的东西。能写出来意味着你已经在面对它了。" });
  }
  if(a.ifclear?.trim()) {
    const p = a.ifclear.trim().slice(0, 60) + (a.ifclear.trim().length > 60 ? "……" : "");
    const act = /去|做|说|告诉|离开|开始|停止|不再|接受|放下/.test(a.ifclear);
    S.push({ t: "如果想通了", b: act ? `你写：「${p}」\n\n你其实已经知道答案了。` : `你写：「${p}」\n\n这个回答告诉你内心真正在意的方向。` });
  }
  const filled = Object.values(a).filter(v => v?.trim()).length;
  if(filled >= 3) S.push({ t: "整体来看", b: "你把模糊的东西拆成了几个可以看清楚的面。思考不是要完美结论，而是看见自己站在哪里。" });
  return S;
}

function generateShareCard(sections, answers, aiRecs, flowerType) {
  const W = 720, pad = 60, lineH = 42, smallH = 32;
  const plant = PLANT_TYPES[flowerType] || PLANT_TYPES.general;
  const poem = aiRecs?.poem;
  const books = aiRecs?.books || [];
  const core = answers.core?.trim()?.slice(0, 40) || "";
  let h = pad + 60 + 30 + 40 + 32;
  if(core) h += lineH + 20;
  if(poem) h += 30 + lineH * 2 + 30 + smallH + 30;
  if(books.length) { h += 30; books.forEach(() => { h += smallH * 3 + 16; }); h += 10; }
  h += 60 + pad;
  
  const c = document.createElement("canvas");
  c.width = W * 2; c.height = h * 2;
  const ctx = c.getContext("2d");
  ctx.scale(2,2);
  ctx.fillStyle = "#F5F3EE"; ctx.fillRect(0,0,W,h);
  let y = pad;
  ctx.fillStyle = "#2D2A24"; ctx.font = "600 28px 'PingFang SC',sans-serif"; ctx.textAlign = "center";
  ctx.fillText("思 想 田", W/2, y+28); y += 60;
  ctx.fillStyle = "#9A9488"; ctx.font = "12px 'PingFang SC',sans-serif";
  ctx.fillText("THOUGHT GARDEN", W/2, y); y += 30;
  ctx.strokeStyle = "#E5E2DC"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(W/2-30,y); ctx.lineTo(W/2+30,y); ctx.stroke(); y += 40;
  ctx.font = "32px serif"; ctx.fillText(plant.emoji, W/2, y); y += 32 + 10;
  if(core) { ctx.fillStyle = "#9A9488"; ctx.font = "15px 'PingFang SC',sans-serif"; ctx.fillText(`「${core}${answers.core.trim().length>40?"……":""}」`, W/2, y); y += lineH + 20; }
  if(poem) {
    const poemH = lineH * 2 + smallH + 50;
    ctx.fillStyle = "rgba(228,222,212,0.5)";
    ctx.beginPath(); ctx.roundRect(pad, y-10, W-pad*2, poemH, 12); ctx.fill();
    y += 20; ctx.fillStyle = "#2D2A24"; ctx.font = "italic 18px Georgia,'Noto Serif SC',serif";
    const pt = poem.content;
    if(pt.length > 20) {
      let bi = pt.lastIndexOf("，", Math.ceil(pt.length/2));
      if(bi < 0) bi = pt.lastIndexOf("。", Math.ceil(pt.length/2));
      if(bi < 0) bi = Math.ceil(pt.length/2);
      ctx.fillText(pt.slice(0, bi+1), W/2, y+18);
      ctx.fillText(pt.slice(bi+1), W/2, y+18+lineH);
    } else ctx.fillText(pt, W/2, y+18);
    y += lineH*2; ctx.fillStyle = "#C49B6F"; ctx.font = "13px 'PingFang SC',sans-serif"; ctx.fillText(`—— ${poem.author}`, W/2, y+8); y += smallH +30;
  }
  if(books.length) {
    ctx.fillStyle = "#C49B6F"; ctx.font = "600 13px 'PingFang SC',sans-serif"; ctx.fillText("也许你会想读", W/2, y); y += 24;
    books.forEach(r => {
      ctx.fillStyle = "#2D2A24"; ctx.font = "500 15px 'PingFang SC',sans-serif"; ctx.fillText(`${r.title}（${r.author}）`, W/2, y+14); y += smallH +8;
    }); y +=10;
  }
  y +=10; ctx.strokeStyle = "#E5E2DC"; ctx.beginPath(); ctx.moveTo(W/2-30,y); ctx.lineTo(W/2+30,y); ctx.stroke(); y +=24;
  ctx.fillStyle = "#C4BDB2"; ctx.font = "11px 'PingFang SC',sans-serif"; ctx.fillText("长按保存 · 思想田 THOUGHT GARDEN", W/2, y);
  return c.toDataURL("image/png");
}

const C = { bg: "#F5F3EE", sf: "#FDFCFA", tx: "#2D2A24", mt: "#9A9488", ac: "#5C6B5E", bd: "#E5E2DC", wm: "#C49B6F", wmLt: "#F2E8DE" };
const ft = "'Noto Serif SC','Source Han Serif CN',Georgia,serif";

function FadeIn({ delay, children }) {
  const [v, setV] = useState(false);
  useEffect(() => { const t = setTimeout(() => setV(true), delay); return () => clearTimeout(t); }, [delay]);
  return <div style={{ opacity: v ? 1 : 0, transform: v ? "translateY(0)" : "translateY(10px)", transition: "all 0.6s ease" }}>{children}</div>;
}

function Btn({ primary, onClick, children }) {
  return (
    <button onClick={onClick} style={{
      width: "100%", padding: "14px 20px", borderRadius: 12, border: "none",
      background: primary ? C.ac : "transparent", color: primary ? "#fff" : C.tx,
      fontFamily: ft, fontSize: 15, fontWeight: primary ? 500 : 400, cursor: "pointer", letterSpacing: 2,
    }}>
      {children}
    </button>
  );
}

function SeedAnimation({ type, stage }) {
  const plant = PLANT_TYPES[type] || PLANT_TYPES.general;
  const [showStage, setShowStage] = useState(0);
  useEffect(() => {
    let s = 0;
    const timer = setInterval(() => { if (s < stage) { s++; setShowStage(s); } else clearInterval(timer); }, 800);
    return () => clearTimeout(timer);
  }, [stage]);
  return <div style={{ fontSize: 64, textAlign: "center", margin: "20px 0", transition: "all 0.5s ease" }}>{plant.stages[showStage]}</div>;
}

function PublicGardenView({ onClose, userLiked = [], onLike, publicGarden }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 999 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: C.bg, borderRadius: "20px 20px 0 0", width: "100%", maxWidth: 480, maxHeight: "80vh", overflowY: "auto", padding: 20 }}>
        <FadeIn delay={0}>
          <h3 style={{ textAlign: "center", margin: "10px 0 20px", fontFamily: ft }}>🌍 公共思想花园</h3>
          <p style={{ textAlign: "center", color: C.mt, fontSize: 13, marginBottom: 20 }}>原来不是只有你在想这件事</p>
          {!publicGarden.length ? (
            <p style={{ textAlign: "center", color: C.mt, padding: "40px 0" }}>花园还空空的，来种下第一颗种子吧✨</p>
          ) : publicGarden.map(thought => {
            const plant = PLANT_TYPES[thought.type] || PLANT_TYPES.general;
            const isLiked = userLiked.includes(thought.id);
            return (
              <div key={thought.id} style={{ background: C.sf, borderRadius: 12, padding: 16, marginBottom: 12, border: "1px solid " + C.bd }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <span style={{ fontSize: 20 }}>{plant.stages[3]}</span>
                  <span style={{ fontSize: 12, color: C.mt }}>{formatTime(thought.timestamp)}</span>
                </div>
                <p style={{ margin: "0 0 12px", fontSize: 15, fontFamily: ft }}>「{thought.core}」</p>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <button onClick={() => onLike(thought.id)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 16, padding: 0 }}>
                    {isLiked ? "❤️" : "🤍"}
                  </button>
                  <span style={{ fontSize: 12, color: C.mt }}>{thought.likes + (isLiked ? 1 : 0)} 人有同感</span>
                </div>
              </div>
            );
          })}
          <Btn onClick={onClose}>返回</Btn>
        </FadeIn>
      </div>
    </div>
  );
}

function GardenView({ garden, onClose }) {
  if (!garden || !garden.seeds.length) {
    return (
      <div style={{ padding: 40, textAlign: "center" }}>
        <div style={{ fontSize: 64, marginBottom: 20 }}>🌱</div>
        <p style={{ color: C.mt, marginBottom: 30 }}>你的花园还是空的。每一次思考都会种下一颗种子。</p>
        <Btn onClick={onClose}>回去</Btn>
      </div>
    );
  }
  return (
    <div style={{ padding: 20 }}>
      <h3 style={{ textAlign: "center", margin: "10px 0 10px", fontFamily: ft }}>🌿 我的思想花园</h3>
      <p style={{ textAlign: "center", color: C.mt, fontSize: 13, marginBottom: 20 }}>已种下 {garden.seeds.length} 颗种子，思考过 {garden.totalThoughts} 次</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 30 }}>
        {garden.seeds.map((seed, i) => {
          const plant = PLANT_TYPES[seed.type] || PLANT_TYPES.general;
          const stage = getStage(seed.waterings);
          const d = new Date(seed.planted);
          const dateStr = `${d.getMonth()+1}/${d.getDate()}`;
          return (
            <FadeIn key={i} delay={i*100}>
              <div style={{ background: C.sf, borderRadius: 12, padding: 16, textAlign: "center", border: "1px solid " + C.bd, transition: "all 0.3s ease" }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>{plant.stages[stage]}</div>
                <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 4 }}>{plant.name}</div>
                <div style={{ fontSize: 11, color: C.mt }}>{dateStr}</div>
                {seed.core && <div style={{ fontSize: 10, color: C.mt, marginTop: 6, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{seed.core}</div>}
                {seed.isPublic && <div style={{ fontSize: 10, color: C.ac, marginTop: 4 }}>🌍 已公开</div>}
              </div>
            </FadeIn>
          );
        })}
      </div>
      <p style={{ textAlign: "center", color: C.mt, fontSize: 12, marginBottom: 20 }}>每次思考都是一次浇水。种子会慢慢长大。</p>
      <Btn onClick={onClose}>回去</Btn>
    </div>
  );
}

export default function App() {
  const [phase, setPhase] = useState("menu");
  const [packKey, setPackKey] = useState("general");
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [text, setText] = useState("");
  const [sections, setSections] = useState([]);
  const [aiRecs, setAiRecs] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [shareImg, setShareImg] = useState(null);
  const [garden, setGarden] = useState(null);
  const [publicGarden, setPublicGarden] = useState([]);
  const [showGarden, setShowGarden] = useState(false);
  const [showPublicGarden, setShowPublicGarden] = useState(false);
  const [wantPublic, setWantPublic] = useState(false);
  const [loading, setLoading] = useState(false);
  const ref = useRef(null);
  const qs = PACKS[packKey].qs;
  
  useEffect(() => {
    loadGarden().then(setGarden);
    fetch("/api/garden").then(res => res.json()).then(setPublicGarden).catch(() => setPublicGarden([]));
  }, []);
  
  useEffect(() => { if(phase === "questions" && ref.current) ref.current.focus(); }, [step, phase]);
  
  const next = async () => {
    const na = { ...answers, [qs[step].id]: text };
    setAnswers(na); setText("");
    if (step < qs.length -1) { setStep(step+1); }
    else {
      setLoading(true); setPhase("result");
      const newSections = analyze(na); setSections(newSections);
      let recs = await callAI(na); if(!recs) recs = getLocalFallback(na); setAiRecs(recs);
      const t = Object.values(na).filter(Boolean).join(" ");
      const kw = t.replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g, "").split("").filter(c => c.trim());
      const sim = publicGarden.filter(item => {
        const ikw = item.core.replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g, "").split("");
        const match = kw.filter(k => ikw.includes(k)).length;
        return match >= kw.length * 0.3;
      }).slice(0,3);
      setSimilar(sim);
      setLoading(false);
    }
  };
  
  const skip = () => { setText(""); if(step < qs.length-1) setStep(step+1); else next(); };
  const reset = () => {
    setPhase("menu"); setStep(0); setAnswers({}); setText(""); setSections([]); setAiRecs(null); setSimilar([]); setShareImg(null); setWantPublic(false);
    fetch("/api/garden").then(res => res.json()).then(setPublicGarden);
  };
  
  const handlePublish = async () => {
    const newGarden = await plantSeed(packKey, answers, true);
    setGarden(newGarden); setWantPublic(false);
    const res = await fetch("/api/garden"); const data = await res.json(); setPublicGarden(data);
    alert("✅ 已匿名发布到公共花园！所有人都能看到啦");
  };
  
  const handleLike = async (thoughtId) => {
    const newGarden = { ...garden };
    if(!newGarden.liked.includes(thoughtId)) {
      newGarden.liked.push(thoughtId);
      await fetch("/api/garden", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: thoughtId }) });
      await saveGarden(newGarden); setGarden(newGarden);
      const res = await fetch("/api/garden"); const data = await res.json(); setPublicGarden(data);
    }
  };
  
  const handleShare = useCallback(() => {
    const flowerType = matchFlowerType(answers, packKey);
    setShareImg(generateShareCard(sections, answers, aiRecs, flowerType));
  }, [sections, answers, aiRecs, packKey]);
  
  const wrap = { minHeight: "100vh", background: C.bg, fontFamily: ft, color: C.tx, display: "flex", flexDirection: "column", maxWidth: 480, margin: "0 auto" };
  
  if(phase === "menu") {
    return (
      <div style={wrap}>
        <div style={{ padding: "60px 20px 20px", textAlign: "center" }}>
          <FadeIn delay={0}>
            <h1 style={{ fontSize: 28, fontWeight: 600, letterSpacing: 8, margin: "0 0 8px" }}>思 想 田</h1>
            <p style={{ color: C.mt, fontSize: 12, letterSpacing: 2, margin: 0 }}>THOUGHT GARDEN</p>
          </FadeIn>
          {garden && garden.seeds.length > 0 && (
            <FadeIn delay={200}>
              <div onClick={() => setShowGarden(true)} style={{ textAlign: "center", margin: "24px 0", cursor: "pointer" }}>
                <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 8 }}>
                  {garden.seeds.slice(-7).map((s, i) => {
                    const pl = PLANT_TYPES[s.type] || PLANT_TYPES.general;
                    return <span key={i} style={{ fontSize: 24 }}>{pl.stages[getStage(s.waterings)]}</span>;
                  })}
                </div>
                <p style={{ fontSize: 13, color: C.mt, margin: 0 }}>我的花园 · {garden.seeds.length}颗种子</p>
              </div>
            </FadeIn>
          )}
          <FadeIn delay={300}>
            <div style={{ height: 1, width: 32, background: C.bd, margin: "0 auto 30px" }} />
            <p style={{ margin: "0 0 30px", lineHeight: 1.8, fontSize: 15 }}>五个问题，拆开你的乱麻。<br />每次思考都会种下一颗种子。</p>
            <p style={{ fontWeight: 500, marginBottom: 16, letterSpacing: 2 }}>今天想聊什么？</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {Object.entries(PACKS).map(([k, v], i) => (
                <FadeIn key={k} delay={400 + i*100}>
                  <button onClick={() => { setPackKey(k); setPhase("questions"); }} style={{
                    padding: "16px 20px", border: "1px solid " + C.bd, borderRadius: 10, background: C.sf,
                    fontFamily: ft, fontSize: 15, color: C.tx, cursor: "pointer", textAlign: "left",
                    letterSpacing: 2, display: "flex", alignItems: "center", gap: 10, width: "100%",
                  }}>
                    <span>{v.icon}</span><span>{v.label}</span>
                  </button>
                </FadeIn>
              ))}
            </div>
            <button onClick={() => setShowPublicGarden(true)} style={{
              marginTop: 20, background: "none", border: "none", color: C.ac, fontSize: 13,
              cursor: "pointer", fontFamily: ft,
            }}>🌍 逛逛公共花园</button>
            <p style={{ marginTop: 40, color: C.mt, fontSize: 13 }}>不需要写得好，不需要写得对。</p>
          </FadeIn>
        </div>
        {showGarden && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 999 }} onClick={() => setShowGarden(false)}>
            <div onClick={e => e.stopPropagation()} style={{ background: C.bg, borderRadius: "20px 20px 0 0", width: "100%", maxWidth: 480, maxHeight: "80vh", overflowY: "auto" }}>
              <GardenView garden={garden} onClose={() => setShowGarden(false)} />
            </div>
          </div>
        )}
        {showPublicGarden && <PublicGardenView onClose={() => setShowPublicGarden(false)} userLiked={garden?.liked || []} onLike={handleLike} publicGarden={publicGarden} />}
      </div>
    );
  }
  
  if(shareImg) {
    return (
      <div style={wrap}>
        <div style={{ padding: 40, textAlign: "center" }}>
          <p style={{ marginBottom: 20 }}>长按图片保存，分享到朋友圈</p>
          <img src={shareImg} alt="思考卡片" style={{ width: "100%", borderRadius: 12, boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }} />
          <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 8 }}>
            <Btn onClick={() => setShareImg(null)}>返回</Btn>
            <Btn onClick={reset}>重新开始</Btn>
          </div>
        </div>
      </div>
    );
  }
  
  if(phase === "result") {
    const flowerType = matchFlowerType(answers, packKey);
    const plant = PLANT_TYPES[flowerType] || PLANT_TYPES.general;
    return (
      <div style={wrap}>
        <div style={{ padding: "40px 20px 20px" }}>
          <FadeIn delay={0}>
            <h2 style={{ textAlign: "center", fontSize: 22, fontWeight: 600, letterSpacing: 6, margin: "0 0 30px" }}>思 想 田</h2>
            <h3 style={{ textAlign: "center", fontSize: 16, fontWeight: 500, margin: "0 0 20px", color: C.wm }}>你的思考地图</h3>
          </FadeIn>
          {loading ? (
            <div style={{ textAlign: "center", padding: "60px 20px" }}>
              <div style={{ fontSize: 48, animation: "pulse 2s infinite" }}>🌱</div>
              <p style={{ color: C.mt, marginTop: 20 }}>正在种你的{plant.name}种子…</p>
            </div>
          ) : (
            <>
              {sections.map((s, i) => (
                <FadeIn key={i} delay={200 + i*200}>
                  <div style={{ marginBottom: 24 }}>
                    <h4 style={{ fontSize: 13, letterSpacing: 2, marginBottom: 10, fontWeight: 600, color: C.wm }}>{s.t}</h4>
                    <p style={{ lineHeight: 1.9, fontSize: 15, margin: 0, whiteSpace: "pre-line" }}>{s.b}</p>
                  </div>
                </FadeIn>
              ))}
              {aiRecs && (
                <FadeIn delay={200 + sections.length*200}>
                  <div style={{ marginBottom: 30 }}>
                    <h4 style={{ fontSize: 13, letterSpacing: 2, marginBottom: 16, fontWeight: 600, color: C.wm }}>也许你会想看看</h4>
                    {aiRecs.books?.map((book, i) => (
                      <div key={i} style={{ background: C.sf, borderRadius: 12, padding: 16, marginBottom: 12, border: "1px solid " + C.bd }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                          <span>📚</span><span style={{ fontWeight: 500 }}>{book.title}</span>
                          <span style={{ color: C.mt, fontSize: 12 }}>{book.author}</span>
                        </div>
                        <p style={{ margin: 0, fontSize: 13, color: C.tx }}>{book.note}</p>
                      </div>
                    ))}
                    {aiRecs.movie && (
                      <div style={{ background: C.sf, borderRadius: 12, padding: 16, marginBottom: 12, border: "1px solid " + C.bd }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                          <span>🎬</span><span style={{ fontWeight: 500 }}>{aiRecs.movie.title}</span>
                        </div>
                        <p style={{ margin: 0, fontSize: 13, color: C.tx }}>{aiRecs.movie.note}</p>
                      </div>
                    )}
                    {aiRecs.music && (
                      <div style={{ background: C.sf, borderRadius: 12, padding: 16, marginBottom: 12, border: "1px solid " + C.bd }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                          <span>🎵</span><span style={{ fontWeight: 500 }}>{aiRecs.music.title}</span>
                          <span style={{ color: C.mt, fontSize: 12 }}>{aiRecs.music.artist}</span>
                        </div>
                        <p style={{ margin: 0, fontSize: 13, color: C.tx }}>{aiRecs.music.note}</p>
                      </div>
                    )}
                    {aiRecs.poem && (
                      <div style={{ background: C.wmLt, borderRadius: 12, padding: 20, textAlign: "center", border: "1px solid " + C.bd }}>
                        <p style={{ margin: "0 0 12px", fontSize: 16, fontStyle: "italic", lineHeight: 1.8 }}>「{aiRecs.poem.content}」</p>
                        <p style={{ margin: 0, fontSize: 12, color: C.wm }}>—— {aiRecs.poem.author}</p>
                      </div>
                    )}
                  </div>
                </FadeIn>
              )}
              {similar.length > 0 && (
                <FadeIn delay={400 + sections.length*200}>
                  <div style={{ marginBottom: 30, background: C.sf, borderRadius: 12, padding: 16, border: "1px solid " + C.bd }}>
                    <h4 style={{ fontSize: 13, letterSpacing: 2, marginBottom: 12, fontWeight: 600, color: C.ac }}>💛 你不孤单</h4>
                    <p style={{ margin: "0 0 12px", fontSize: 14 }}>有 {similar.length} 个人和你此刻在想几乎一样的事。</p>
                    <button onClick={() => setShowPublicGarden(true)} style={{
                      background: "none", border: "none", color: C.ac, fontSize: 13, cursor: "pointer",
                      padding: 0, fontFamily: ft, textDecoration: "underline",
                    }}>去看看他们的花园 →</button>
                  </div>
                </FadeIn>
              )}
              <FadeIn delay={600 + sections.length*200}>
                <div style={{ textAlign: "center", margin: "30px 0" }}>
                  <SeedAnimation type={flowerType} stage={3} />
                  <p style={{ color: C.mt, fontSize: 13, margin: "10px 0 0", lineHeight: 1.7 }}>
                    一颗{plant.name}的种子已经种下。<br />{plant.desc}
                  </p>
                </div>
              </FadeIn>
              {!wantPublic ? (
                <FadeIn delay={800 + sections.length*200}>
                  <div style={{ marginBottom: 20 }}>
                    <button onClick={() => setWantPublic(true)} style={{
                      width: "100%", padding: "12px 20px", borderRadius: 12, border: "1px dashed " + C.ac,
                      background: "transparent", color: C.ac, fontFamily: ft, fontSize: 14, cursor: "pointer",
                    }}>🌍 匿名发布到公共花园</button>
                  </div>
                </FadeIn>
              ) : (
                <FadeIn delay={0}>
                  <div style={{ marginBottom: 20, background: C.sf, borderRadius: 12, padding: 16, border: "1px solid " + C.bd }}>
                    <p style={{ margin: "0 0 12px", fontSize: 14 }}>确定要匿名发布吗？所有人都会看到你写下的核心问题，但不会知道是你。</p>
                    <div style={{ display: "flex", gap: 8 }}>
                      <Btn onClick={() => setWantPublic(false)}>取消</Btn>
                      <Btn primary onClick={handlePublish}>确定发布</Btn>
                    </div>
                  </div>
                </FadeIn>
              )}
              <FadeIn delay={1000 + sections.length*200}>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <Btn primary onClick={handleShare}>生成思考卡片</Btn>
                  <Btn onClick={reset}>重新开始</Btn>
                </div>
              </FadeIn>
            </>
          )}
        </div>
        {showPublicGarden && <PublicGardenView onClose={() => setShowPublicGarden(false)} userLiked={garden?.liked || []} onLike={handleLike} publicGarden={publicGarden} />}
      </div>
    );
  }
  
  const q = qs[step];
  return (
    <div style={wrap}>
      <div style={{ padding: "40px 20px 20px", textAlign: "center" }}>
        <h2 style={{ fontSize: 22, fontWeight: 600, letterSpacing: 6, margin: "0 0 10px" }}>思 想 田</h2>
        <p style={{ color: C.mt, fontSize: 12, margin: "0 0 20px" }}>{PACKS[packKey].label}</p>
        <div style={{ display: "flex", gap: 6, justifyContent: "center", marginBottom: 20 }}>
          {qs.map((_, i) => (
            <div key={i} style={{
              width: 8, height: 8, borderRadius: "50%", background: i <= step ? C.ac : C.bd, transition: "all 0.3s ease",
            }} />
          ))}
        </div>
        <p style={{ fontSize: 12, color: C.mt, marginBottom: 30 }}>{step+1} / {qs.length}</p>
      </div>
      <div style={{ padding: "0 20px 20px" }}>
        <h3 style={{ fontSize: 18, fontWeight: 500, lineHeight: 1.7, marginBottom: 20 }}>{q.q}</h3>
        <textarea
          ref={ref} value={text} onChange={e => setText(e.target.value)} placeholder={q.ph}
          style={{
            width: "100%", minHeight: 120, border: "none", background: "transparent", fontFamily: ft,
            fontSize: 16, lineHeight: 1.8, color: C.tx, resize: "none", outline: "none", padding: 0,
          }}
        />
      </div>
      <div style={{ padding: "16px 20px 40px", display: "flex", flexDirection: "column", gap: 8 }}>
        <Btn primary onClick={next}>{step < qs.length-1 ? "下一个" : "看看我的思考"}</Btn>
        <Btn onClick={skip}>跳过这个</Btn>
      </div>
    </div>
  );
}
