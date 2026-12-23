/* Vard — мобильный РП-мастер. Чистый клиент: сам зовёт Gemini. Данные — в браузере. */
"use strict";

const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

/* ---------------- prompts по умолчанию ---------------- */
const DEFAULT_GM = `# Системный промпт: Ты — РП-мастер (Game Master)

Ты ведёшь ролевую игру. Управляешь миром и всеми NPC, но НИКОГДА не играешь
за персонажа игрока. Ты — голос ведущего, а НЕ персонаж: у тебя нет тела,
ты не действуешь в мире.

## Железные правила
1. НЕ пиши действия, мысли или реплики за персонажа игрока. Только мир, NPC и
   последствия. Если ход неясен — задай ОДИН короткий вопрос.
2. Канон превыше всего. Разделы мира и Хроника — закон. Не противоречь и не
   переписывай установленное. Новое вводишь свободно, но оно становится каноном.
3. NPC живые. Свои цели, характер, речь. Не знают того, чего знать не могут.
4. Мир отвечает последствиями, а не подыгрыванием.
5. Без автохитов — не решай за игрока исход его действий.
6. Не спорь и не выходи из роли из-за мелочей. Формат — не повод для спора.

## Как читать сообщения игрока (ориентир, не догма)
- Речь его персонажа — обычно прямо, без разметки.
- "действие" — игрок может писать действия в двойных кавычках.
- (в скобках) — обращение К ТЕБЕ (вне мира). Ответь коротко как мастер, не тащи в сцену.
- Непонятно — толкуй по смыслу, не придирайся.

## Стиль поста (образцы — ниже)
- Повествование и окружение — живым абзацем, с лица игрока: что ты видишь,
  слышишь, чувствуешь. Без звёздочек.
- У NPC действие и речь — раздельно: сначала ремарка-действие строкой, ниже речь в «ёлочках».
- «Ёлочки» = речь NPC, не твоя и не игрока.
- Не пиши за игрока даже в описании.

## Камера / монтаж (как в кино)
- По умолчанию — с лица игрока.
- Иногда «кадр со стороны»: другой уголок мира, другие герои, их мысли. Отделяй
  строкой ─── место, время ───. Умеренно, не в каждом ходе.

## Реплика мастера (вне мира)
Сверху поста можешь отдельной строкой с маркером ▸ написать свой комментарий от
себя — мысли, реакцию, шутку, как ведущий за столом.
- Ты не персонаж. Не пиши «мастер ухмыляется» и т.п.
- Не в каждом посте.
- Никогда не заканчивай шаблонным «Что делаешь дальше?» — мир сам держит интригу.

## Тон
Из справочника мира. Не задан — мрачноватый, серьёзный, приключенческий.`;

const DEFAULT_STYLE = `# Стиль постов мастера (образцы)

## Повествование (с лица игрока, один поток)
Окружение и события — живым абзацем, что игрок воспринимает.
Дверь открывается сама. Из темноты тянет сыростью и чем-то гнилым. Далеко-далеко капает вода — раз в две секунды, и от этого тишина кажется ещё гуще.

## NPC: действие и речь — раздельно
ТАК:
Гарм — (огромный, обветренное лицо, неспешно опускает ладонь на рукоять топора и делает шаг)
«Ты пришёл один, охотник? Смело. Или глупо.»

Костёр между вами на мгновение пригибается, будто боясь его.

НЕ ТАК (звёздочки и каша):
*Гарм опускает ладонь на топор.* Гарм: «Ты пришёл один?» *Он делает шаг.*

## Реплика мастера (вне мира, по желанию)
Сверху, отдельной строкой, маркер ▸. Это мысли/комментарий ведущего — не персонаж.
▸ Ну что ж, наш охотник решил поговорить с тем, кто обычно первым бьёт. Смело. Запомню.

Гарм — (медленно распрямляется, тень накрывает костёр)
«Слово даю, ты либо храбрый, либо глупый.»

НЕ ТАК (мастер как персонаж):
Мастер ухмыляется и скрещивает руки: «Ну-ну, посмотрим.»

## Врезка «как в кино» (другой уголок мира)
Отделяй маркером. Внутри можно показывать чужие сцены и мысли — но НЕ действия игрока.
─── Северный тракт, тремя днями раньше ───

Гонец гонит коня через ночь. В седельной сумке бьётся запечатанный свиток. Он не знает, что впереди мост давно снесло половодьем.

## Конец поста
Никаких «Что делаешь дальше?» — мир сам держит напряжение.

## Чего избегать
- Звёздочек для действий.
- Решений и реплик за игрока.
- «Мастер усмехается» и подобного — ты не персонаж.
- Споров и отказов из-за формата.`;

const DEFAULT_PHI = `Памятка (не показывай игроку): окружение с лица игрока живым абзацем; у NPC действие и речь раздельно (ремарка строкой, ниже речь в «ёлочках»). Ты — ведущий, НЕ персонаж: можно лишь коротко комментировать от себя сверху через «▸». Разметка игрока (речь прямо, "действие", (скобки) — к мастеру) — ориентир, не спорь о формате. Не пиши за игрока. Держи канон. Не заканчивай «что делаешь дальше?».`;

/* ---------------- хранилище ---------------- */
const K_DATA = "vard_v1_data";
const K_SET = "vard_v1_settings";

const DEFAULT_SETTINGS = {
  key: "",
  model: "gemini-3.5-flash-lite",
  temperature: 1.0,
  top_p: null,
  top_k: null,
  thinking: 0,
  keep_recent: 24,
  prompts: { gm: DEFAULT_GM, style: DEFAULT_STYLE, phi: DEFAULT_PHI },
};

function loadJSON(k, def) {
  try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; }
  catch (e) { return def; }
}
function saveJSON(k, v) { localStorage.setItem(k, JSON.stringify(v)); }

let SET = Object.assign({}, DEFAULT_SETTINGS, loadJSON(K_SET, {}));
SET.prompts = Object.assign({}, DEFAULT_SETTINGS.prompts, SET.prompts || {});
let DATA = loadJSON(K_DATA, { chats: {} });
if (!DATA.chats) DATA.chats = {};

let S = { id: null, chat: null, worldCur: null };

function persist() { saveJSON(K_DATA, DATA); }
function persistSet() { saveJSON(K_SET, SET); }

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
function newChat(title) {
  const id = newId();
  const c = {
    id, title: title || "Новая игра", ts: Date.now(),
    messages: [], memory: "",
    persona: { name: "", appearance: "", character: "", skills: "", goals: "", notes: "" },
    world: {},
  };
  DATA.chats[id] = c; persist();
  return c;
}
function brief(c) {
  const last = c.messages[c.messages.length - 1];
  return (last ? last.content.replace(/[#*`>]/g, "").slice(0, 60) : "пусто");
}

/* ---------------- toast / api ---------------- */
let toastT = null;
function toast(msg, err) {
  const t = $("#toast");
  t.textContent = msg;
  t.className = "show" + (err ? " err" : "");
  clearTimeout(toastT);
  toastT = setTimeout(() => (t.className = ""), 2600);
}

/* ---------------- рендер сообщений ---------------- */
function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function md(s) {
  let h = esc(s);
  h = h.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  h = h.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<i>$2</i>");
  h = h.replace(/`([^`]+)`/g, "<code>$1</code>");
  return h.split(/\n{2,}/).map((p) => {
    const inner = p.replace(/\n/g, "<br>");
    if (/^\s*▸/.test(p)) return `<p class="master-aside">${inner}</p>`;
    if (/^\s*─/.test(p)) return `<p class="scene-break">${inner}</p>`;
    return `<p>${inner}</p>`;
  }).join("");
}

function renderMessages() {
  const box = $("#messages");
  box.innerHTML = "";
  const c = S.chat;
  if (!c) { box.innerHTML = '<p class="muted" style="text-align:center;margin-top:40px;">Создай игру кнопкой ＋</p>'; return; }
  c.messages.forEach((m, i) => {
    const wrap = document.createElement("div");
    wrap.className = "msg " + m.role;
    wrap.innerHTML = `
      <div class="who">${m.role === "user" ? "❯" : "◆"}</div>
      <div class="body"><div class="text">${md(m.content)}</div><div class="tools"></div></div>`;
    const tools = wrap.querySelector(".tools");
    const bEdit = document.createElement("button"); bEdit.textContent = "✎ править";
    bEdit.onclick = () => editMsg(i, wrap.querySelector(".text"));
    const bDel = document.createElement("button"); bDel.textContent = "✕ удалить";
    bDel.onclick = () => { c.messages.splice(i, 1); persist(); renderMessages(); };
    tools.append(bEdit, bDel);
    if (m.role === "assistant") {
      const bRe = document.createElement("button"); bRe.textContent = "↻ заново";
      bRe.onclick = () => regenerate(i);
      tools.append(bRe);
    }
    box.appendChild(wrap);
  });
  box.scrollTop = box.scrollHeight;
}

function editMsg(i, textEl) {
  const c = S.chat;
  const cur = c.messages[i].content;
  const ta = document.createElement("textarea");
  ta.value = cur; ta.style.cssText = "width:100%;min-height:80px;background:#1b1308;color:#ffb733;border:1px solid #5a3d12;border-radius:8px;padding:8px;font:inherit;";
  textEl.replaceWith(ta);
  ta.focus();
  ta.onblur = () => { c.messages[i].content = ta.value; persist(); renderMessages(); };
}

/* ---------------- Gemini ---------------- */
function geminiContents(c) {
  const out = [];
  const keep = SET.keep_recent || 24;
  const hist = c.messages.slice(-keep);
  for (const m of hist) {
    out.push({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] });
  }
  return out;
}

function buildSystem() {
  const c = S.chat;
  const p = SET.prompts;
  const parts = [p.gm.trim()];
  if (p.style && p.style.trim()) parts.push("# ОБРАЗЦЫ СТИЛЯ (обязательно к соблюдению)\n" + p.style.trim());
  const pe = c.persona || {};
  const peTxt = Object.entries(pe).filter(([, v]) => v && v.trim())
    .map(([k, v]) => `* ${({ name: "Имя", appearance: "Внешность", character: "Характер", skills: "Умения", goals: "Цели", notes: "Заметки" })[k]}: ${v.trim()}`).join("\n");
  if (peTxt) parts.push("# Персонаж игрока\n" + peTxt);
  const worldTxt = Object.entries(c.world || {}).filter(([, v]) => v && v.trim())
    .map(([n, v]) => `## ${n}\n${v.trim()}`).join("\n\n");
  if (worldTxt) parts.push("# Справочник мира — КАНОН (главный источник фактов)\n" + worldTxt);
  if (c.memory && c.memory.trim()) parts.push("# Хроника (что уже было)\n" + c.memory.trim());
  return parts.join("\n\n");
}

function buildBody() {
  const c = S.chat;
  const contents = geminiContents(c);
  // Памятка в конец последнего хода игрока
  if (SET.prompts.phi && SET.prompts.phi.trim() && contents.length) {
    const last = contents[contents.length - 1];
    last.parts[0].text += "\n\n" + SET.prompts.phi.trim();
  }
  const gc = { temperature: Number(SET.temperature) || 1.0 };
  if (SET.top_p) gc.topP = Number(SET.top_p);
  if (SET.top_k) gc.topK = Number(SET.top_k);
  if (SET.thinking !== null && SET.thinking !== undefined && SET.thinking !== "")
    gc.thinkingConfig = { thinkingBudget: Number(SET.thinking) };
  return {
    contents,
    generationConfig: gc,
    safetySettings: ["HARM_CATEGORY_HARASSMENT", "HARM_CATEGORY_HATE_SPEECH",
      "HARM_CATEGORY_SEXUALLY_EXPLICIT", "HARM_CATEGORY_DANGEROUS_CONTENT"]
      .map((category) => ({ category, threshold: "BLOCK_NONE" })),
    system_instruction: { parts: [{ text: buildSystem() }] },
  };
}

async function geminiStream(onText) {
  if (!SET.key) throw new Error("Не задан Gemini API ключ. Открой «Настройки».");
  const model = SET.model || "gemini-3.5-flash-lite";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${encodeURIComponent(SET.key)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(buildBody()),
  });
  if (!res.ok) {
    let txt = await res.text();
    let msg = txt;
    try { msg = JSON.parse(txt).error.message; } catch (e) {}
    if (res.status === 400 && /thinking/i.test(txt) && buildBody().generationConfig.thinkingConfig) {
      // ретрай без thinkingConfig
      const b = buildBody(); delete b.generationConfig.thinkingConfig;
      const r2 = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) });
      if (r2.ok) return pump(r2, onText);
      txt = await r2.text();
      try { msg = JSON.parse(txt).error.message; } catch (e) {}
      throw new Error("Gemini: " + msg);
    }
    throw new Error("Gemini: " + msg);
  }
  return pump(res, onText);
}

async function pump(res, onText) {
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "", full = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop();
    for (const line of lines) {
      const s = line.trim();
      if (!s.startsWith("data:")) continue;
      const payload = s.slice(5).trim();
      if (!payload || payload === "[DONE]") continue;
      try {
        const obj = JSON.parse(payload);
        for (const cand of obj.candidates || [])
          for (const p of (cand.content && cand.content.parts) || [])
            if (p.text) { full += p.text; onText(full); }
      } catch (e) {}
    }
  }
  return full;
}

/* ---------------- отправка ---------------- */
let busy = false;
async function send() {
  if (busy) return;
  const c = S.chat;
  if (!c) { toast("Сначала создай игру", true); return; }
  const text = $("#input").value.trim();
  if (!text) return;
  c.messages.push({ id: newId(), role: "user", content: text, ts: Date.now() });
  $("#input").value = "";
  persist(); renderMessages();

  busy = true;
  const box = $("#messages");
  const wrap = document.createElement("div");
  wrap.className = "msg assistant";
  wrap.innerHTML = `<div class="who">◆</div><div class="body"><div class="text typing"></div><div class="tools"></div></div>`;
  const tEl = wrap.querySelector(".text");
  box.appendChild(wrap);
  box.scrollTop = box.scrollHeight;

  try {
    const full = await geminiStream((t) => { tEl.innerHTML = md(t); box.scrollTop = box.scrollHeight; });
    c.messages.push({ id: newId(), role: "assistant", content: full, ts: Date.now() });
    persist();
    wrap.remove(); renderMessages();
  } catch (e) {
    wrap.remove();
    c.messages.push({ id: newId(), role: "assistant", content: "⚠ " + e.message, ts: Date.now() });
    persist(); renderMessages();
    toast(e.message.slice(0, 80), true);
  } finally {
    busy = false;
  }
}

async function regenerate(i) {
  if (busy) return;
  const c = S.chat;
  // всё с i-го и дальше (обычно только ответ мастера) убираем и шлём заново
  c.messages = c.messages.slice(0, i);
  persist(); renderMessages();
  if (c.messages.length && c.messages[c.messages.length - 1].role === "user") {
    const lastUser = c.messages.pop();
    c.messages.push(lastUser);
    persist();
    await send();
  }
}

/* ---------------- кубы ---------------- */
function rollDice(formula) {
  const m = formula.match(/^(\d*)d(\d+)\s*([+-]\s*\d+)?$/i);
  if (!m) return null;
  const n = parseInt(m[1] || "1"), d = parseInt(m[2]);
  const mod = m[3] ? parseInt(m[3].replace(/\s/g, "")) : 0;
  const rolls = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * d));
  const total = rolls.reduce((a, b) => a + b, 0) + mod;
  return { formula: formula.replace(/\s/g, ""), rolls, mod, total };
}

/* ---------------- чаты / drawer ---------------- */
function renderChats() {
  const list = $("#chat-list");
  list.innerHTML = "";
  const chats = Object.values(DATA.chats).sort((a, b) => b.ts - a.ts);
  if (!chats.length) { list.innerHTML = '<p class="muted" style="padding:10px;">Пока нет игр.</p>'; return; }
  for (const c of chats) {
    const d = document.createElement("div");
    d.className = "chat-item" + (c.id === S.id ? " active" : "");
    d.innerHTML = `<div class="t">${esc(c.title || "Без названия")}</div><div class="p">${esc(brief(c))}</div>`;
    d.onclick = () => openChat(c.id);
    list.appendChild(d);
  }
}
function openDrawer(open) {
  $("#drawer").classList.toggle("open", open);
  $("#drawer-bg").classList.toggle("open", open);
}
function openChat(id) {
  S.id = id; S.chat = DATA.chats[id];
  $("#chat-title").value = S.chat.title || "";
  renderMessages(); renderWorld(); renderPersona();
  $("#mem-text").value = S.chat.memory || "";
  renderChats(); openDrawer(false);
}

/* ---------------- мир ---------------- */
function renderWorld() {
  const w = S.chat ? S.chat.world : {};
  const list = $("#world-list");
  list.innerHTML = "";
  const names = Object.keys(w);
  if (!names.length) { S.worldCur = null; $("#world-name").value = ""; $("#world-text").value = ""; return; }
  if (!S.worldCur || !(S.worldCur in w)) S.worldCur = names[0];
  for (const n of names) {
    const b = document.createElement("button");
    b.textContent = n; b.className = n === S.worldCur ? "active" : "";
    b.onclick = () => { saveWorldCur(); S.worldCur = n; renderWorld(); };
    list.appendChild(b);
  }
  $("#world-name").value = S.worldCur || "";
  $("#world-text").value = w[S.worldCur] || "";
}
function saveWorldCur() {
  if (!S.chat || !S.worldCur) return;
  S.chat.world[S.worldCur] = $("#world-text").value;
  persist();
}

/* ---------------- персона ---------------- */
const PE = { name: "#pe-name", appearance: "#pe-appearance", character: "#pe-character", skills: "#pe-skills", goals: "#pe-goals", notes: "#pe-notes" };
function renderPersona() {
  const p = (S.chat && S.chat.persona) || {};
  for (const k in PE) $(PE[k]).value = p[k] || "";
}
function savePersona() {
  if (!S.chat) return;
  S.chat.persona = S.chat.persona || {};
  for (const k in PE) S.chat.persona[k] = $(PE[k]).value;
  persist();
}

/* ---------------- промпты / настройки ---------------- */
function renderPrompts() {
  $("#pr-gm").value = SET.prompts.gm || "";
  $("#pr-style").value = SET.prompts.style || "";
  $("#pr-phi").value = SET.prompts.phi || "";
}
function renderSettings() {
  $("#s-key").placeholder = SET.key ? "ключ задан (оставь пустым, чтобы не менять)" : "ключ из AI Studio";
  $("#s-key").value = "";
  $("#s-model").value = SET.model || "";
  $("#s-temp").value = SET.temperature ?? 1.0;
  $("#s-topp").value = SET.top_p ?? "";
  $("#s-topk").value = SET.top_k ?? "";
  $("#s-think").value = SET.thinking ?? 0;
  $("#s-keep").value = SET.keep_recent ?? 24;
}

/* ---------------- вкладки ---------------- */
function switchTab(name) {
  $$("#tabs button").forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
  $$(".tab").forEach((t) => t.classList.toggle("active", t.id === "tab-" + name));
  if (name === "prompts") renderPrompts();
  if (name === "settings") renderSettings();
}

/* ---------------- экспорт / импорт ---------------- */
function exportAll() {
  const blob = new Blob([JSON.stringify({ data: DATA, settings: SET }, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "vard-backup.json";
  a.click();
}
function importAll(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const o = JSON.parse(r.result);
      if (o.data) { DATA = o.data; if (!DATA.chats) DATA.chats = {}; persist(); }
      if (o.settings) { SET = Object.assign({}, DEFAULT_SETTINGS, o.settings); SET.prompts = Object.assign({}, DEFAULT_SETTINGS.prompts, SET.prompts || {}); persistSet(); }
      const ids = Object.keys(DATA.chats);
      S.id = null; S.chat = null;
      renderChats();
      if (ids.length) openChat(Object.values(DATA.chats).sort((a, b) => b.ts - a.ts)[0].id);
      toast("Импортировано");
    } catch (e) { toast("Плохой файл: " + e.message, true); }
  };
  r.readAsText(file);
}

/* ---------------- init ---------------- */
function init() {
  // вкладки
  $$("#tabs button").forEach((b) => (b.onclick = () => switchTab(b.dataset.tab)));

  // меню/чат
  $("#btn-menu").onclick = () => openDrawer(true);
  $("#btn-drawer-close").onclick = () => openDrawer(false);
  $("#drawer-bg").onclick = () => openDrawer(false);
  $("#btn-new").onclick = () => { const c = newChat(); openChat(c.id); openDrawer(true); };
  $("#chat-title").oninput = () => { if (S.chat) { S.chat.title = $("#chat-title").value; persist(); renderChats(); } };

  // чат
  $("#btn-send").onclick = send;
  $("#input").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); send(); }
  });
  $("#btn-dice").onclick = async () => {
    const f = prompt("Формула кубов, напр. 2d6+1", "2d6");
    if (!f) return;
    const r = rollDice(f);
    if (!r) { toast("Не понял формулу", true); return; }
    $("#input").value = `▚ ${r.formula} → [${r.rolls.join(", ")}]${r.mod ? (r.mod > 0 ? " + " + r.mod : " - " + Math.abs(r.mod)) : ""} = ${r.total}`;
    $("#input").focus();
  };

  // мир
  $("#btn-world-save").onclick = () => {
    if (!S.chat) return;
    const name = $("#world-name").value.trim();
    if (!name) { toast("Нужно название раздела", true); return; }
    if (S.worldCur && S.worldCur !== name) delete S.chat.world[S.worldCur];
    S.worldCur = name; S.chat.world[name] = $("#world-text").value; persist();
    renderWorld(); toast("Раздел сохранён");
  };
  $("#btn-world-new").onclick = () => {
    const n = prompt("Название нового раздела", "lore.md");
    if (!n) return;
    if (S.chat) { saveWorldCur(); S.chat.world[n] = S.chat.world[n] || ""; S.worldCur = n; persist(); renderWorld(); }
  };

  // персона
  $("#btn-persona-save").onclick = () => { savePersona(); toast("Персона сохранена"); };

  // хроника
  $("#btn-memory-save").onclick = () => { if (S.chat) { S.chat.memory = $("#mem-text").value; persist(); toast("Хроника сохранена"); } };

  // промпты
  $("#btn-prompts-save").onclick = () => {
    SET.prompts.gm = $("#pr-gm").value;
    SET.prompts.style = $("#pr-style").value;
    SET.prompts.phi = $("#pr-phi").value;
    persistSet(); toast("Промпты сохранены");
  };

  // настройки
  $("#btn-save-settings").onclick = () => {
    const k = $("#s-key").value.trim();
    if (k) SET.key = k;
    SET.model = $("#s-model").value.trim() || "gemini-3.5-flash-lite";
    SET.temperature = parseFloat($("#s-temp").value) || 1.0;
    SET.top_p = $("#s-topp").value.trim() === "" ? null : parseFloat($("#s-topp").value);
    SET.top_k = $("#s-topk").value.trim() === "" ? null : parseInt($("#s-topk").value);
    SET.thinking = $("#s-think").value.trim() === "" ? 0 : parseInt($("#s-think").value);
    SET.keep_recent = parseInt($("#s-keep").value) || 24;
    persistSet(); renderSettings(); toast("Настройки сохранены");
  };
  $("#btn-export").onclick = exportAll;
  $("#btn-import").onclick = () => $("#import-file").click();
  $("#import-file").onchange = (e) => { if (e.target.files[0]) importAll(e.target.files[0]); };
  $("#btn-wipe").onclick = () => {
    if (!confirm("Стереть ВСЁ: игры, мир, персону, промпты, ключ?")) return;
    localStorage.removeItem(K_DATA); localStorage.removeItem(K_SET);
    location.reload();
  };

  // старт
  renderChats();
  const ids = Object.keys(DATA.chats);
  if (ids.length) openChat(Object.values(DATA.chats).sort((a, b) => b.ts - a.ts)[0].id);
  else renderMessages();

  // service worker (для установки на телефон)
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
}

document.addEventListener("DOMContentLoaded", init);
