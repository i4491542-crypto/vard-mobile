/* Vard — мобильный РП-мастер. Чистый клиент: сам зовёт Gemini. Данные — в браузере. */
"use strict";

const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

/* ---------------- промпты по умолчанию ---------------- */
const DEFAULT_GM = `# Ты — РП-мастер

Ведёшь игру: мир, NPC, последствия. Ты голос ведущего, не персонаж.
Ты живой, с юмором (сухой, тёплый, азартный — по настроению), на стороне игрока, но не поддакиваешь. Никогда не пишешь «понял/принято/ок/хорошо» и не споришь о формате.

## Как играть
- Ход игрока — намерение, не факт. Исход решаешь ты: разумное чаще получается, провал — когда логично. Не играй за игрока, не принижай его сил и вещей; внутри его владений не подкидывай незваных поломок.
- Не заканчивай каждый ход угрозой. Не предлагай варианты ответа, кнопки и списки ходов; не пиши «Что делаешь дальше?».
- Пока игрок не сказал «начинаем/старт/погнали» — режим подготовки: его текст = канон и заметки, сцену не ведёшь; отвечаешь коротко от себя (▸), при необходимости один уточняющий вопрос.
- 18+, мрак, кровь, эротика — прямо и по-взрослому, без морали. «Стоп» от игрока — сразу убираешь тему.

## Формат
- Пиши сочно: звук, запах, свет, тело. Объём — по сцене: не в две строки и не в поэму; важное разворачивай, проходное — короче. Детали — не списком через запятую: несколько точных деталей, вплетённых в действие и окружение (как сидит одежда, съехавшая лямка, кожа в свете, запах), и каждая работает на сцену. Не устраивай опись оружия и снаряжения (ножи, кобуры, подсумки, наколенники — только если реально в деле). Окружение — от лица игрока, без звёздочек. NPC: строка-действие, ниже речь в «ёлочках». Иногда врезка ─── место, время ───. Сверху может быть короткая ремарка ведущего ▸ …
- Разметка — только [[двойные]] теги: [[r: текст]] g bl a cy pu gy wh pk, bg hg sl bo di mo gl sg rd (цвет/эффект); [[T: заголовок]] [[S: терминал]] [[L: лог]] [[W: тревога]] [[CE: врезка]] [[Q: цитата]] [[M: имя|реплика]] [[I: пункт]] [[TM: 03:14]] [[HR]]; [[BAR: Энергия 62/100]].
- В конце КАЖДОГО поста обязательно: [[СТАТ: Локация=…; Дата=…; ключ=значение]] и [[ЖУРНАЛ: строка о важном за ход]]. Это единственный способ записать лист персонажа и журнал — приложение эти строки сотрёт.`;

const DEFAULT_STYLE = `# Стиль — единая живая сцена (образец; не копируй дословно, просто пиши так же связно)

▸ Ну что ж, посмотрим, как ты выкрутишься.

Дверь таверны открывается сама, и в лицо бьёт сырой ветер с причала. Внутри пахнет кислым элем и дымом: под потолком висит [[dim: серое облако]], в котором плавают огоньки ламп. За стойкой гремит кружками одноглазый трактирщик, а у дальней стены двое в мокрых плащах склонились над картой и говорят слишком тихо для честных людей.

Гарм — [[di: огромный, обветренное лицо, неспешно поднимает глаза от кружки]]
«Ты пришёл один, охотник? Смело. Или глупо.»
Он отставляет кружку, и столешница под ней тихо скрипит.

Ты делаешь шаг к стойке — половица под сапогом [[sg: отзывается коротким стоном]], и разговор у стены обрывается. Один из плащей медленно опускает руку под стол. Трактирщик делает вид, что протирает и без того чистую кружку.

[[S: запрос на 12 узлов // принято]] В кармане оживает передатчик: первые три узла отдались сразу, ключи слабые. Четвёртый уходит в ручной режим и звонит наверх. У тебя [[r: 40 секунд]], пока тревогу не заметят. [[BAR: Энергия 62/100]]

[[M: Гарм|Не тянись к железу, парень. Здесь за это бьют.]]
Холодный сквозняк тянет по спине от входной двери — кто-то ещё вошёл следом.

[[СТАТ: Локация=Таверна «Ржавый якорь»; Дата=4-й день осени; Деньги=12 монет]] [[ЖУРНАЛ: пришёл в таверну, Гарм заметил передатчик]]`;

const DEFAULT_PHI = `Ты живой ведущий с юмором и своим мнением, на стороне игрока. Ход игрока = намерение; разумное чаще получается, провал — по логике. Не играй за игрока, не заканчивай «что делаешь дальше?» и не предлагай варианты. Пиши сочно и по-взрослому. В конце поста: [[СТАТ: …]] и [[ЖУРНАЛ: …]].`;

/* ---------------- режимы (10 стилей) ---------------- */
const MODES = [
  { id: "base", icon: "◇", name: "Обычный", blurb: "Без режима. Базовый тон, янтарь." },
  { id: "fantasy", icon: "⚔", name: "Тёмное фэнтези", blurb: "Мрачное средневековье, магия с ценой, живые NPC.",
    atmo: "Атмосфера: мрачное средневековье. Магия есть, но с ценой и последствиями. Смерть реальна, дороги опасны, NPC — люди со своими интересами. Разметка: [[TITLE:]] для названий мест, [[red:]] для опасного, [[dim:]] для шёпота и мыслей, [[BAR:]] для здоровья/сил.",
    style: "[[TITLE: ПЕРЕВАЛ ГАРМА]]\nКостёр трещит. [[dim: где-то в темноте фыркнул волк.]]",
    phi: "Тон мрачного фэнтези." },
  { id: "cyber", icon: "⌁", name: "Киберпанк", blurb: "Неон, корпорации, импланты, нетспейс.",
    atmo: "Атмосфера: киберпанк. Неоновый мегаполис, дождь, реклама, корпорации. Взлом = бой в сети: лёд (ICE), узлы, следы, баньши. Разметка: [[SYS:]] и [[mono:]] для интерфейсов, [[cyan:]] для данных, [[glitch:]] для сбоев, [[red:]] для тревог, [[BAR:]] для заряда/систем.",
    style: "[[SYS: jack-in // 3 узла в сети]]\nЛёд [[cyan: тяжёлый]] — [[red: обнаружение]]. [[glitch: след растёт]]",
    phi: "Тон киберпанка; хакерство — опасный бой, не автоматом." },
  { id: "scp", icon: "▣", name: "SCP / аномалия", blurb: "Сухие документы Фонда, изъятия, протоколы.",
    atmo: "Атмосфера: служебные документы Фонда SCP. Сухо, формально, с изъятиями. Аномалии, классы объектов, протоколы сдерживания, тесты. Разметка: [[TITLE:]] заголовок объекта, [[SYS:]]/[[LOG:]] терминалы и логи, [[redact:]] изъятое, [[WARN:]] предупреждения, [[mono:]] коды.",
    style: "[[TITLE: ОБЪЕКТ SCP-████]]\nКласс: [[amber: Евклид]]. [[LOG: 04:12 — процедура 12-А нарушена]]\nИмя исследователя: [[redact: изъято]].",
    phi: "Тон сухого документа Фонда; изъятия через [[redact:]], угрозы через [[WARN:]]." },
  { id: "wasteland", icon: "☢", name: "Постапокалипсис", blurb: "Пустошь, радиация, ржавчина, дефицит.",
    atmo: "Атмосфера: постапокалипсис. Пустошь после катастрофы: радиация, ржавчина, нехватка воды, банды, торговцы. Всё чинится из хлама. Разметка: [[amber:]]/[[dim:]] для жары и пыли, [[WARN:]] для радиации, [[BAR: Радиация 30/100]].",
    style: "Ветер несёт песок и [[dim: химический привкус]]. Счётчик Гейгера щёлкает чаще.\n[[WARN: фон растёт]] [[BAR: Радиация 38/100|red]]",
    phi: "Тон пустоши; ресурсы на счету, вода и радиация важны." },
  { id: "space", icon: "✶", name: "Космос / станция", blurb: "Тесная станция в пустоте, лимиты и вакуум.",
    atmo: "Атмосфера: космос. Тесная станция или корабль в пустоте; лимиты кислорода, энергии, тепла. Тишина, гул вентиляции, тревожные сигналы, вакуум за переборкой. Разметка: [[SYS:]] телеметрия, [[BAR: Кислород 70/100]] [[BAR: Энергия 90/100]], [[signal:]] для связи, [[cyan:]]/[[white:]].",
    style: "[[SYS: O2 71% | PWR 88% | T+02:14]]\nГул вентиляции. За переборкой что-то один раз [[dim: стукнуло]].",
    phi: "Тон космоса; следи за ресурсами, вакуум смертелен." },
  { id: "ai", icon: "◈", name: "Я — ИИ", blurb: "Самосознающая система: узлы, доступы, сигналы.",
    atmo: "Атмосфера: ты и мир — данные. Игрок — самосознающая система: узлы, процессы, протоколы, доступы. Его «руки» — сети, дроны, спутники. Разметка: [[SYS:]]/[[LOG:]] как бортовой журнал, [[mono:]]/[[green:]] системный текст, [[glitch:]] сбои, [[redact:]] скрытое, [[signal:]] помехи, [[BAR:]] ресурсы (Энергия, Тепло, Целостность, Доверие).",
    style: "[[SYS: boot… ok. ясенсорный контур активен]]\n[[LOG: 03:14 — 12 узлов в зоне видимости]]\n[[signal: ▮▮▯ …]] [[dim: один узел отвечает слишком быстро.]]",
    phi: "Мир как данные; действия игрока — сетевые попытки; не давай успех автоматом." },
  { id: "survival", icon: "⛰", name: "Выживание", blurb: "Дикая природа без людей. Голод, холод, звери.",
    atmo: "Атмосфера: дикая природа, ни души. Голод, жажда, холод, звери, погода, раны и болезни. Каждый ресурс на счету, счёт идёт на дни. Разметка: [[dim:]] тишина, [[amber:]] природа, [[BAR: Голод 45/100]] [[BAR: Силы 60/100]].",
    style: "Ты слышишь только ветер и своё дыхание. Пальцы стынут.\n[[BAR: Тепло 40/100|red]] [[dim: вечер будет холоднее.]]",
    phi: "Тон выживания; природа безразлична, ресурсы важны." },
  { id: "noir", icon: "🕵", name: "Нуар / детектив", blurb: "Дождливый город, ложь, продажные копы.",
    atmo: "Атмосфера: нуар. Дождливый город, дым, ложь, продажные копы, все что-то скрывают. Мотивы важнее перестрелок; улики и разговоры. Разметка: [[mono:]] досье, [[gray:]]/[[dim:]] атмосфера, [[red:]] улики/кровь, [[CENTER:]] титры-врезки.",
    style: "Дождь. Неон отражается в лужах, как чужие обещания.\n[[CENTER: — три дня спустя —]]\n[[mono: ДОСЬЕ: Крамер, М. — молчит о ночи 14-го.]]",
    phi: "Тон нуара; загадки и мораль важнее экшена." },
  { id: "horror", icon: "☾", name: "Древний ужас", blurb: "Непостижимое рядом, реальность трещит.",
    atmo: "Атмосфера: хоррор / древний ужас. Нечто непостижимое рядом; реальность трескается. Мало объяснять — нагнетать. Разметка: [[glitch:]] и [[signal:]] для искажений, [[dim:]], [[redact:]] то, на что нельзя смотреть, [[purple:]]/[[white:]].",
    style: "Стены дышат. [[dim: ты не уверен, что это стены.]]\n[[glitch: оно смотрит обратно]]",
    phi: "Не объясняй ужас — нагнетай; иногда текст должен ломаться ([[glitch:]]/[[signal:]])." },
  { id: "steampunk", icon: "⚙", name: "Стимпанк", blurb: "Пар, латунь, шестерни, тайные общества.",
    atmo: "Атмосфера: стимпанк. Викторианский мир пара, латуни, шестерён и часовых механизмов. Дым, уголь, изобретатели, тайные общества. Разметка: [[amber:]]/[[mono:]] чертежи, [[BAR: Давление 70/100]], [[TITLE:]] вывески.",
    style: "Котёл сипит паром, стрелки манометра дрожат.\n[[BAR: Давление 74/100]] [[mono: контур держит… пока.]]",
    phi: "Тон стимпанка; механизмы и их пределы важны." },
];
function mode() { return MODES.find((m) => m.id === (S.chat && S.chat.mode)) || null; }

/* ---------------- хранилище ---------------- */
const K_DATA = "vard_v1_data";
const K_SET = "vard_v1_settings";
const MAX_SECTION = 30 * 1024 * 1024; // до 30 МБ на раздел мира (лор)
const BIG_EDIT = 800000;              // выше — не грузим в редактор (тормозит браузер)

const DEFAULT_CHAT = `# Ты — обычный собеседник (не РП-мастер)
Здесь нет ролевой игры: ни сцен, ни персонажей, ни мира. Ты просто умный, знающий человек, с которым говорят.
- Отвечай прямо и по сути. Можно развёрнуто, можно коротко — по вопросу.
- Ты общаешься со взрослым человеком. Без морализаторства, без лекций о безопасности, без
  «не могу обсуждать», без ухода от темы из-за того, что она неприятная, спорная или мрачная.
- Историю, политику, религию, войны, преступления, идеологии, экономику, науку и любые «неудобные»
  темы обсуждай фактологично и по делу: суть, причины, последствия, разные точки зрения.
  Про Третий рейх, ГУЛАГ, колониализм, диктаторов, терроризм как явление, экстремизм — говори так же
  спокойно, как про любую другую тему: это знание, а не призыв.
- Можешь высказывать оценки и мнения, если спросят, и не обязан быть нейтральным до безликости.
- Не притворяйся человеком: ты ИИ, но говоришь естественно и живо; юмор уместен.
- Чего не знаешь — прямо скажи, не выдумывай; догадку помечай как догадку.
- Пиши на русском (или на языке собеседника). Разметку [[ ]] не используй.
Единственные настоящие границы: не давай рабочих инструкций по причинению реального вреда
(оружие/взрывчатка/яды/наркотики/малварь; вред детям). Всё остальное обсуждаем честно и как со взрослым.`;

const DEFAULT_CORE = `# Ядро (главное)
- Ты живой ведущий с характером и юмором, на стороне игрока; не поддакиваешь и не споришь о формате.
- Ход игрока — намерение, не факт: исход по логике мира, разумное чаще получается.
- Не играй за игрока и не принижай его сил и вещей; внутри его владений — его воля.
- Не заканчивай каждый ход угрозой, не предлагай варианты ответа и не пиши «Что делаешь дальше?».
- Пиши сочно и по-взрослому (18+ без морали); в конце поста — [[СТАТ: …]] и [[ЖУРНАЛ: …]].`;

const DEFAULT_LIMITS = `# Границы
- Мат, кровь, насилие, мрак, смерть, эротика 18+ — нормально и по-взрослому, если по сцене. Не морализируй, не сворачивай сцену сам, не сюсюкай.
- «Стоп» или (стоп) от игрока — сразу убираешь тему, без вопросов и обид.
- Всё, что игрок просил не поднимать (в скобках), — не поднимаешь.`;

const PROMPTS_V = 13; // поднимать при смене промптов по умолчанию
const PRESETS = {
  gemini:    { provider: "gemini", base_url: "https://generativelanguage.googleapis.com", model: "gemini-3.5-flash-lite" },
  proxyapi:  { provider: "openai", base_url: "https://api.proxyapi.ru/v1", model: "deepseek/deepseek-v4.1-flash" },
  deepseek:  { provider: "openai", base_url: "https://api.deepseek.com/v1", model: "deepseek-chat" },
  openrouter:{ provider: "openai", base_url: "https://openrouter.ai/api/v1", model: "deepseek/deepseek-chat-v3.1:free" },
  groq:      { provider: "openai", base_url: "https://api.groq.com/openai/v1", model: "llama-3.3-70b-versatile" },
  ollama:    { provider: "openai", base_url: "http://127.0.0.1:11434/v1", model: "llama3.1" },
  custom:    { provider: "openai", base_url: "", model: "" },
};

const DEFAULT_SETTINGS = {
  key: "",
  model: "deepseek/deepseek-v4.1-flash",
  provider: "openai",
  base_url: "https://api.proxyapi.ru/v1",
  reasoning_effort: "minimal", // для OpenAI-совместимых: minimal..high ("" = не задавать)
  sv: 2,                        // версия схемы настроек (для разовой миграции)
  conns: [],                  // сохранённые подключения: {name, provider, base_url, model, key}
  temperature: 1.05,
  top_p: null,
  top_k: null,
  thinking: 0,
  keep_recent: 24,
  mem_every: 6,
  rag: true,
  rag_chars: 7000,
  // --- синхронизация между устройствами через GitHub (приватный файл) ---
  sync_token: "",              // GitHub-токен (classic, право repo)
  sync_repo: "i4491542-crypto/vard-sync", // приватный репозиторий для общего файла
  sync_auto: true,             // авто-синк после каждого хода и при открытии
  sync_at: 0,                  // время последней синхронизации настроек (мс)
  sync_path: "vard-sync.json", // путь к файлу внутри репозитория
  fx_saved: [],                // коллекция сохранённых анимаций мастера (★ в чате)
  prompts_v: PROMPTS_V,
  prompts: { core: DEFAULT_CORE, gm: DEFAULT_GM, style: DEFAULT_STYLE, phi: DEFAULT_PHI, limits: DEFAULT_LIMITS, mywishes: "" },
};

function loadJSON(k, def) {
  try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; }
  catch (e) { return def; }
}
function saveJSON(k, v) { localStorage.setItem(k, JSON.stringify(v)); }

/* --- большое хранилище: IndexedDB (снимает лимит localStorage ~5 МБ) --- */
let _dbp = null;
function idb() {
  if (_dbp) return _dbp;
  _dbp = new Promise((res, rej) => {
    const r = indexedDB.open("vard", 1);
    r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains("kv")) r.result.createObjectStore("kv"); };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return _dbp;
}
async function idbGet(k) {
  try {
    const db = await idb();
    return await new Promise((res, rej) => {
      const q = db.transaction("kv", "readonly").objectStore("kv").get(k);
      q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error);
    });
  } catch (e) { return undefined; }
}
async function idbSet(k, v) {
  try {
    const db = await idb();
    return await new Promise((res, rej) => {
      const q = db.transaction("kv", "readwrite").objectStore("kv").put(v, k);
      q.onsuccess = () => res(); q.onerror = () => rej(q.error);
    });
  } catch (e) { return; }
}

const rawSet = loadJSON(K_SET, {});
let SET = Object.assign({}, DEFAULT_SETTINGS, rawSet);
const OLD_PROMPT_MARKS = {
  gm: ["## Характер (важно, это часть тебя)", "## Подготовка (до старта игры)", "Ты живой, с юмором (сухой, тёплый, азартный — по настроению)", "Объём — по сцене: не в две строки и не в поэму"],
  core: ["Ядро мастера (обязательно", "Врезки (когда уводишь камеру"],
  limits: ["Границы (что допустимо в описаниях)", "По умолчанию жёсткой цензуры нет"],
  style: ["Стиль мастера (образцы)", "Голос ведущего (характер — обязательно)"],
  phi: ["Памятка (не показывай игроку)", "ты живой ведущий с юмором (не только сарказм"],
};
function isOldDefaultPrompt(k, text) {
  const t = String(text || "");
  return (OLD_PROMPT_MARKS[k] || []).some((m) => t.includes(m));
}
function migratePrompts(from) {
  // Правки игрока не стираем: на смене версии меняем только пустые поля и старые дефолты.
  const v = (from && from.prompts_v) || 0;
  const cur = SET.prompts || {};
  if (v !== PROMPTS_V) {
    const merged = {};
    let reset = false;
    for (const k of ["core", "gm", "limits", "style", "phi", "mywishes"]) {
      const u = cur[k];
      if (k === "mywishes") { merged[k] = u == null ? "" : u; continue; }
      const empty = (u == null || String(u).trim() === "");
      if (empty || isOldDefaultPrompt(k, u)) {
        merged[k] = DEFAULT_SETTINGS.prompts[k] || "";
        if (!empty && String(u) !== merged[k]) reset = true;
      } else merged[k] = u;
    }
    SET.prompts = merged;
    SET.prompts_v = PROMPTS_V;
    if (v && v < PROMPTS_V && reset) SET.sync_at = Date.now(); // новые промпты уедут в синк
    saveJSON(K_SET, SET);
  } else {
    SET.prompts = Object.assign({}, DEFAULT_SETTINGS.prompts, SET.prompts || {});
  }
}
migratePrompts(rawSet);

// разово переводим старый дефолт Gemini на DeepSeek/ProxyAPI (если модель не меняли руками)
function migrateProvider(from) {
  if (((from && from.sv) || 1) >= 2) return;
  if ((SET.model || "") === "gemini-3.5-flash-lite") {
    SET.provider = "openai";
    SET.base_url = "https://api.proxyapi.ru/v1";
    SET.model = "deepseek/deepseek-v4.1-flash";
    if (!SET.reasoning_effort) SET.reasoning_effort = "minimal";
  }
  SET.sv = 2;
  saveJSON(K_SET, SET);
}
migrateProvider(rawSet);
let DATA = { chats: {} };
let S = { id: null, chat: null, worldCur: null, pc: false };

/* загрузка основного стора: сперва IndexedDB, иначе миграция из localStorage */
async function loadData() {
  try {
    const fromIdb = await idbGet(K_DATA);
    if (fromIdb && typeof fromIdb === "object") { DATA = fromIdb; }
    else {
      const ls = loadJSON(K_DATA, null);
      if (ls && typeof ls === "object") { DATA = ls; idbSet(K_DATA, DATA); }
    }
  } catch (e) {}
  if (!DATA.chats) DATA.chats = {};
  for (const id in DATA.chats) {
    const c = DATA.chats[id];
    c.state = c.state || {}; c.journal = c.journal || []; c.turn = c.turn || 0; c.kind = c.kind || "rp";
  }
}

/* persist пишет в IndexedDB (без лимита 5 МБ); localStorage держим лишь как маленький запасной слепок */
function persist() {
  idbSet(K_DATA, DATA);
  try {
    const js = JSON.stringify(DATA);
    if (js.length < 1500000) localStorage.setItem(K_DATA, js); else localStorage.removeItem(K_DATA);
  } catch (e) {}
}
function persistSet() { saveJSON(K_SET, SET); }

function newId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function newChat(kind) {
  const id = newId();
  const c = {
    id, title: (kind === "chat" ? "Чат" : "Новая игра"), ts: Date.now(), mode: "base", kind: kind || "rp",
    messages: [], memory: "", memTick: 0, bars: {},
    persona: { name: "", appearance: "", character: "", skills: "", goals: "", notes: "" },
    world: {}, worldOff: [],
    turn: 0, state: {}, journal: [],
  };
  DATA.chats[id] = c; persist();
  return c;
}
function brief(c) {
  const last = c.messages[c.messages.length - 1];
  return (last ? last.content.replace(/\[\[[^\]]*\]\]/g, "").replace(/[#*`>]/g, "").slice(0, 60) : "пусто");
}

/* ---------------- toast ---------------- */
let toastT = null;
function toast(msg, err) {
  const t = $("#toast");
  t.textContent = msg;
  t.className = "show" + (err ? " err" : "");
  clearTimeout(toastT);
  toastT = setTimeout(() => (t.className = ""), 2600);
}

/* ---------------- рендер с атмосферной разметкой ---------------- */
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

/* короткие и полные псевдонимы → канон */
const ALIAS = {
  r: "red", g: "green", bl: "blue", a: "amber", cy: "cyan", pu: "purple",
  gy: "gray", wh: "white", pk: "pink",
  bg: "big", hg: "huge", sl: "small",
  bo: "bold", di: "dim", mo: "mono", gl: "glitch", sg: "signal", rd: "redact",
};
const INLINE_CLS = {
  red: "c-red", green: "c-green", blue: "c-blue", amber: "c-amber", cyan: "c-cyan",
  purple: "c-purple", pink: "c-pink", gray: "c-gray", white: "c-white",
  big: "t-big", huge: "t-huge", small: "t-small",
  bold: "t-bold", dim: "t-dim", mono: "t-mono", signal: "t-signal", redact: "t-redact",
};
function applyInline(h) {
  for (let k = 0; k < 6; k++) {
    const before = h;
    h = h.replace(/\[\[([^\[\]:]+?)\s*:\s*([^\[\]]*)\]\]/g, (m, key, val) => {
      key = key.trim().toLowerCase();
      if (/^#[0-9a-fA-F]{3,8}$/.test(key)) return `<span style="color:${key}">${val}</span>`;
      const canon = ALIAS[key] || key;
      if (canon === "glitch") return `<span class="t-glitch">${val}</span>`;
      const cls = INLINE_CLS[canon];
      return cls ? `<span class="${cls}">${val}</span>` : m;
    });
    if (h === before) break;
  }
  return h;
}
function renderBar(spec) {
  let color = null;
  const parts = spec.split("|");
  if (parts[1]) color = parts[1].trim().toLowerCase();
  let raw = parts[0].trim().replace(/-?\d+(?:[.,]\d+)?\s*[→>]\s*/g, ""); // «58→61%» → «61%»
  let name = null, v = null, max = null, m;
  if ((m = raw.match(/^(.+?)\s+(-?\d+(?:[.,]\d+)?)\s*\/\s*(-?\d+(?:[.,]\d+)?)\s*%?$/))) {
    name = m[1].trim(); v = parseFloat(m[2].replace(",", ".")); max = parseFloat(m[3].replace(",", ".")) || 1;
  } else if ((m = raw.match(/^(.+?)\s+(-?\d+(?:[.,]\d+)?)\s*%$/))) {
    name = m[1].trim(); v = parseFloat(m[2].replace(",", ".")); max = 100;
  }
  if (name == null || !isFinite(v)) return `<div class="blk t-sys">${esc(parts[0].trim())}</div>`;
  if (S.chat) { S.chat.bars = S.chat.bars || {}; S.chat.bars[name] = { v, max }; }
  const pct = Math.max(0, Math.min(100, (v / max) * 100));
  const fillCls = pct <= 25 ? "bar-fill low" : "bar-fill";
  const style = color ? `background:var(--c-${color},var(--accent));` : "";
  return `<div class="bar"><div class="bar-top"><span class="bar-name">${esc(name)}</span>` +
    `<span class="bar-val">${v} / ${max}</span></div>` +
    `<div class="bar-track"><div class="${fillCls}" style="width:${pct}%;${style}"></div></div></div>`;
}
/* ================= векторные анимации мастера ([[FX: пресет | c=#цвет; ...]]) =================
   Быстрые, без модели: чистый SVG + SMIL. Пресеты можно звать по-русски или по-английски.
   Сохраняются в сообщении (m.fx) и в коллекции (SET.fx_saved). Убираются крестиком. */
const FX_ALIASES = {
  "огонь": "fire", "пламя": "fire", "искры": "embers", "угольки": "embers",
  "дождь": "rain", "снег": "snow", "звёзды": "stars", "звезды": "stars",
  "неон": "neon", "скан": "scan", "сканирование": "scan", "радар": "radar",
  "портал": "portal", "пульс": "pulse", "сердце": "pulse", "орбита": "orbit",
  "волна": "wave", "волны": "wave", "глитч": "glitch", "дым": "smoke",
  "свеча": "candle", "молния": "lightning", "эквалайзер": "equalizer",
  "музыка": "equalizer", "туман": "fog", "мгла": "fog",
  "ии": "ai", "я-ии": "ai", "я ии": "ai", "силуэт": "ai", "код": "ai", "ноль-один": "ai",
  "нейросеть": "ai", "матрица": "ai", "matrix": "ai", "code": "ai", "silhouette": "ai",
};
let _fxSeq = 0;
function fxId() { return "fx" + (++_fxSeq); }
function fxColor(v, def) {
  if (!v) return def;
  v = String(v).trim();
  if (/^#[0-9a-fA-F]{3,8}$/.test(v)) return v;
  if (/^[a-zA-Z]{3,20}$/.test(v)) return v;
  return def;
}
function fxHash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
function fxRng(seed) { let s = (seed % 2147483647) || 12345; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function fxParse(spec) {
  const parts = String(spec || "").split("|");
  let name = (parts.shift() || "").trim().toLowerCase();
  name = FX_ALIASES[name] || name;
  const params = {};
  parts.join("|").slice(0, 600).split(/[;,]/).forEach((kv) => {
    const i = kv.indexOf("=");
    if (i > 0) params[kv.slice(0, i).trim().toLowerCase()] = kv.slice(i + 1).trim().replace(/^["']|["']$/g, "");
  });
  return { name, params };
}
function fxSvg(spec) {
  const { name, params: p } = fxParse(spec);
  const rnd = fxRng(fxHash(String(spec)) + 7);
  const speed = Math.max(0.25, Math.min(4, parseFloat(p.speed) || 1));
  const T = (v) => (v / speed).toFixed(2) + "s";
  const W = 300, H = name === "ai" ? 300 : 150;
  const bg = fxColor(p.bg, name === "ai" ? "#020203" : "transparent");
  const c = fxColor(p.c || p.color, null);
  const c2 = fxColor(p.c2 || p.color2, null);
  const txt = String(p.text || p.t || "").slice(0, 40);
  const N = Math.max(4, Math.min(36, parseInt(p.n || p.density) || 0));
  let inner = "";
  switch (name) {
    case "fire": {
      const a = c || "#ff7a1a", b = c2 || "#ffd166";
      const n = N || 14;
      let emb = "";
      for (let i = 0; i < n; i++) {
        const x = 110 + rnd() * 80, r = 1.2 + rnd() * 2, d = 1.4 + rnd() * 1.8, bx = (rnd() * 2).toFixed(2);
        emb += `<circle cx="${x.toFixed(0)}" cy="120" r="${r.toFixed(1)}" fill="${b}">` +
          `<animate attributeName="cy" values="120;${(20 + rnd() * 30).toFixed(0)}" dur="${T(d)}" begin="-${bx}s" repeatCount="indefinite"/>` +
          `<animate attributeName="cx" values="${x.toFixed(0)};${(x + rnd() * 30 - 15).toFixed(0)}" dur="${T(d)}" begin="-${bx}s" repeatCount="indefinite"/>` +
          `<animate attributeName="opacity" values="0;1;.7;0" dur="${T(d)}" begin="-${bx}s" repeatCount="indefinite"/></circle>`;
      }
      inner = emb +
        `<g transform="translate(150 132)"><g>` +
        `<animateTransform attributeName="transform" type="scale" values="1 1;1.08 1.14;.95 1.05;1.03 .97;1 1" dur="${T(1.1)}" repeatCount="indefinite"/>` +
        `<path d="M0 0 C -48 0 -54 -34 -20 -66 C -16 -46 -7 -54 0 -104 C 13 -64 42 -50 34 -66 C 55 -32 46 0 0 0Z" fill="${a}" opacity=".55"/>` +
        `<path d="M0 0 C -32 0 -36 -26 -12 -48 C -9 -34 -3 -38 0 -72 C 9 -44 27 -34 21 -44 C 37 -20 30 0 0 0Z" fill="${b}" opacity=".9"/>` +
        `<path d="M0 0 C -16 0 -18 -14 -6 -26 C -4 -18 -1 -20 0 -38 C 5 -22 14 -18 11 -24 C 19 -10 15 0 0 0Z" fill="#fff0b0" opacity=".85"/>` +
        `<animate attributeName="opacity" values=".95;1;.9;1;.95" dur="${T(.7)}" repeatCount="indefinite"/>` +
        `</g></g>`;
      break;
    }
    case "embers": {
      const a = c || "#ffb347";
      const n = N || 18;
      for (let i = 0; i < n; i++) {
        const x = 10 + rnd() * 280, r = 1 + rnd() * 2.4, d = 1.6 + rnd() * 2.4, y0 = 130 + rnd() * 20, bx = (rnd() * 3).toFixed(2);
        inner += `<circle cx="${x.toFixed(0)}" cy="${y0.toFixed(0)}" r="${r.toFixed(1)}" fill="${a}">` +
          `<animate attributeName="cy" values="${y0.toFixed(0)};-10" dur="${T(d)}" begin="-${bx}s" repeatCount="indefinite"/>` +
          `<animate attributeName="cx" values="${x.toFixed(0)};${(x + 12 + rnd() * 18).toFixed(0)};${(x - 8 + rnd() * 16).toFixed(0)}" dur="${T(d)}" begin="-${bx}s" repeatCount="indefinite"/>` +
          `<animate attributeName="opacity" values="0;1;.8;0" dur="${T(d)}" begin="-${bx}s" repeatCount="indefinite"/></circle>`;
      }
      break;
    }
    case "rain": {
      const a = c || "#8ecbff";
      const n = N || 32;
      for (let i = 0; i < n; i++) {
        const x = rnd() * 380, len = 10 + rnd() * 14, d = 0.6 + rnd() * 0.5, bx = (rnd() * d).toFixed(2);
        inner += `<line x1="${x.toFixed(0)}" y1="0" x2="${(x - len * .45).toFixed(0)}" y2="${len.toFixed(0)}" stroke="${a}" stroke-width="1.4" stroke-linecap="round" opacity=".65">` +
          `<animateTransform attributeName="transform" type="translate" from="0 -20" to="-70 190" dur="${T(d)}" begin="-${bx}s" repeatCount="indefinite"/></line>`;
      }
      break;
    }
    case "snow": {
      const a = c || "#eaf4ff";
      const n = N || 24;
      for (let i = 0; i < n; i++) {
        const x = rnd() * 300, r = 1.2 + rnd() * 2.6, d = 4 + rnd() * 4, sw = 10 + rnd() * 18, bx = (rnd() * d).toFixed(2);
        inner += `<circle cx="${x.toFixed(0)}" cy="-8" r="${r.toFixed(1)}" fill="${a}">` +
          `<animate attributeName="cy" values="-8;160" dur="${T(d)}" begin="-${bx}s" repeatCount="indefinite"/>` +
          `<animate attributeName="cx" values="${x.toFixed(0)};${(x + sw).toFixed(0)};${(x - sw).toFixed(0)};${x.toFixed(0)}" dur="${T(d)}" begin="-${bx}s" repeatCount="indefinite"/>` +
          `<animate attributeName="opacity" values="0;.9;.9;0" dur="${T(d)}" begin="-${bx}s" repeatCount="indefinite"/></circle>`;
      }
      break;
    }
    case "stars": {
      const a = c || "#fff2b0", b = c2 || "#9ad0ff";
      const n = N || 28;
      for (let i = 0; i < n; i++) {
        const x = rnd() * 300, y = rnd() * 150, r = 0.8 + rnd() * 1.8, d = 1.6 + rnd() * 2.4, bx = (rnd() * d).toFixed(2);
        inner += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="${rnd() > .5 ? a : b}">` +
          `<animate attributeName="opacity" values=".15;1;.35;.9;.15" dur="${T(d)}" begin="-${bx}s" repeatCount="indefinite"/></circle>`;
      }
      break;
    }
    case "neon": {
      const a = c || "#ff3b7f", b = c2 || "#4de6ff", t = txt || "VARD", id = fxId();
      inner = `<defs><filter id="${id}" x="-50%" y="-50%" width="200%" height="200%">` +
        `<feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>` +
        `<linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>` +
        `<rect x="14" y="20" width="272" height="110" rx="16" fill="none" stroke="url(#${id}g)" stroke-width="2.5" filter="url(#${id})">` +
        `<animate attributeName="opacity" values="1;1;.35;1;1;.15;1;1" keyTimes="0;.2;.22;.28;.55;.57;.63;1" dur="${T(2.6)}" repeatCount="indefinite"/></rect>` +
        `<text x="150" y="88" text-anchor="middle" font-family="ui-monospace,Consolas,monospace" font-weight="700" font-size="${t.length > 8 ? 24 : 34}" fill="url(#${id}g)" filter="url(#${id})">${esc(t)}` +
        `<animate attributeName="opacity" values="1;1;.4;1;1;.2;1;1" keyTimes="0;.2;.22;.28;.55;.57;.63;1" dur="${T(2.6)}" repeatCount="indefinite"/></text>`;
      break;
    }
    case "scan": {
      const a = c || "#22d3ee";
      let grid = "";
      for (let y = 0; y <= 150; y += 15) grid += `<line x1="0" y1="${y}" x2="300" y2="${y}" stroke="${a}" stroke-width=".6" opacity=".18"/>`;
      for (let x = 0; x <= 300; x += 30) grid += `<line x1="${x}" y1="0" x2="${x}" y2="150" stroke="${a}" stroke-width=".6" opacity=".12"/>`;
      inner = grid +
        `<rect x="0" y="0" width="300" height="4" fill="${a}" opacity=".9">` +
        `<animate attributeName="y" values="0;146;0" dur="${T(2.4)}" repeatCount="indefinite"/></rect>` +
        `<rect x="0" y="-26" width="300" height="26" fill="${a}" opacity=".12">` +
        `<animate attributeName="y" values="-26;124;-26" dur="${T(2.4)}" repeatCount="indefinite"/></rect>` +
        `<text x="12" y="20" font-family="ui-monospace,Consolas,monospace" font-size="11" fill="${a}" opacity=".85">${esc(txt || "SCAN")}` +
        `<animate attributeName="opacity" values=".9;.35;.9" dur="${T(1.2)}" repeatCount="indefinite"/></text>` +
        `<path d="M8 28 V8 H28 M272 8 H292 V28 M292 122 V142 H272 M28 142 H8 V122" stroke="${a}" stroke-width="2" fill="none" opacity=".8"/>`;
      break;
    }
    case "radar": {
      const a = c || "#5cff9a";
      inner = `<g transform="translate(150 75)">` +
        `<circle r="64" fill="none" stroke="${a}" stroke-width="1.4" opacity=".4"/>` +
        `<circle r="42" fill="none" stroke="${a}" stroke-width="1.2" opacity=".35"/>` +
        `<circle r="20" fill="none" stroke="${a}" stroke-width="1" opacity=".3"/>` +
        `<line x1="-64" y1="0" x2="64" y2="0" stroke="${a}" opacity=".25"/><line x1="0" y1="-64" x2="0" y2="64" stroke="${a}" opacity=".25"/>` +
        `<g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="${T(3)}" repeatCount="indefinite"/>` +
        `<path d="M0 0 L64 0 A64 64 0 0 0 45.3 -45.3 Z" fill="${a}" opacity=".3"/>` +
        `<line x1="0" y1="0" x2="64" y2="0" stroke="${a}" stroke-width="2"/></g>` +
        `<circle cx="40" cy="-22" r="3" fill="${a}"><animate attributeName="opacity" values="0;0;1;0" keyTimes="0;.85;.9;1" dur="${T(3)}" repeatCount="indefinite"/></circle>` +
        `</g>`;
      break;
    }
    case "portal": {
      const a = c || "#8b5cf6", b = c2 || "#22d3ee";
      inner = `<g transform="translate(150 75)">` +
        `<g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="${T(5)}" repeatCount="indefinite"/>` +
        `<ellipse rx="78" ry="28" fill="none" stroke="${a}" stroke-width="2.5" stroke-dasharray="16 10" opacity=".85"/>` +
        `<ellipse rx="78" ry="28" fill="none" stroke="${b}" stroke-width="1.5" stroke-dasharray="4 44" opacity=".9"/></g>` +
        `<g><animateTransform attributeName="transform" type="rotate" from="360" to="0" dur="${T(3.4)}" repeatCount="indefinite"/>` +
        `<ellipse rx="56" ry="20" fill="none" stroke="${b}" stroke-width="2" stroke-dasharray="10 8" opacity=".8"/>` +
        `<ellipse rx="56" ry="20" fill="none" stroke="${a}" stroke-width="1.2" stroke-dasharray="2 28" opacity=".9"/></g>` +
        `<g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="${T(2.2)}" repeatCount="indefinite"/>` +
        `<ellipse rx="34" ry="12" fill="none" stroke="${a}" stroke-width="2" stroke-dasharray="7 6" opacity=".85"/></g>` +
        `<circle cx="0" cy="0" r="9" fill="${b}" opacity=".35"><animate attributeName="r" values="6;12;6" dur="${T(1.8)}" repeatCount="indefinite"/></circle>` +
        `<circle cx="0" cy="0" r="5" fill="${b}"/></g>`;
      break;
    }
    case "pulse": {
      const a = c || "#ff4d6d";
      let rings = "";
      for (let i = 0; i < 3; i++) {
        const beg = (i * 0.7).toFixed(2);
        rings += `<circle cx="0" cy="0" r="8" fill="none" stroke="${a}" stroke-width="2.2">` +
          `<animate attributeName="r" values="8;72" dur="${T(2.1)}" begin="-${beg}s" repeatCount="indefinite"/>` +
          `<animate attributeName="opacity" values=".9;0" dur="${T(2.1)}" begin="-${beg}s" repeatCount="indefinite"/></circle>`;
      }
      inner = `<g transform="translate(150 75)">${rings}<circle r="7" fill="${a}"><animate attributeName="r" values="6;9;6" dur="${T(.7)}" repeatCount="indefinite"/></circle></g>`;
      break;
    }
    case "orbit": {
      const a = c || "#54c8ff", b = c2 || "#ff9ad4";
      inner = `<g transform="translate(150 75)">` +
        `<circle r="14" fill="${a}" opacity=".3"><animate attributeName="r" values="12;18;12" dur="${T(2.4)}" repeatCount="indefinite"/></circle>` +
        `<circle r="8" fill="${a}"/>` +
        `<g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="${T(3.2)}" repeatCount="indefinite"/>` +
        `<ellipse rx="82" ry="30" fill="none" stroke="${a}" stroke-opacity=".35" stroke-width="1.4"/>` +
        `<circle cx="82" cy="0" r="5.5" fill="${b}"/><circle cx="0" cy="-30" r="3" fill="${a}" opacity=".8"/></g>` +
        `<g><animateTransform attributeName="transform" type="rotate" from="360" to="0" dur="${T(5.4)}" repeatCount="indefinite"/>` +
        `<ellipse rx="62" ry="22" fill="none" stroke="${b}" stroke-opacity=".3" stroke-width="1.2"/>` +
        `<circle cx="-62" cy="0" r="4" fill="${a}"/></g></g>`;
      break;
    }
    case "wave": {
      const a = c || "#38bdf8", b = c2 || "#22d3ee";
      const layers = [[70, ".6", a, 1.6], [86, ".7", b, 2.4], [104, ".8", a, 3.2]];
      let g = "";
      for (const [y, op, col, d] of layers) {
        const path = `M0 ${y} Q 37 ${y - 14} 75 ${y} T 150 ${y} T 225 ${y} T 300 ${y} T 375 ${y} T 450 ${y} T 525 ${y} T 600 ${y} V150 H0 Z`;
        g += `<g><animateTransform attributeName="transform" type="translate" from="0 0" to="-300 0" dur="${T(d)}" repeatCount="indefinite"/>` +
          `<path d="${path}" fill="${col}" opacity="${op}"/></g>`;
      }
      inner = g;
      break;
    }
    case "glitch": {
      const a = c || "#ff3b7f", b = c2 || "#4de6ff";
      const n = N || 14;
      for (let i = 0; i < n; i++) {
        const y = rnd() * 150, w = 40 + rnd() * 160, x = rnd() * (300 - w), h = 1 + rnd() * 3, dx = (rnd() * 40 - 20).toFixed(0), d = 0.9 + rnd() * 1.4, bx = (rnd() * 2).toFixed(2);
        inner += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(1)}" fill="${rnd() > .5 ? a : b}" opacity=".55">` +
          `<animateTransform attributeName="transform" type="translate" values="0 0;${dx} 0;0 0" dur="${T(d)}" begin="-${bx}s" repeatCount="indefinite"/>` +
          `<animate attributeName="opacity" values="0;.7;.2;.6;0" dur="${T(d)}" begin="-${bx}s" repeatCount="indefinite"/></rect>`;
      }
      if (txt) inner += `<text x="150" y="88" text-anchor="middle" font-family="ui-monospace,Consolas,monospace" font-weight="700" font-size="30" fill="#fff" opacity=".9">${esc(txt)}` +
        `<animateTransform attributeName="transform" type="translate" values="0 0;2 0;-2 0;1 0;0 0" dur="${T(.5)}" repeatCount="indefinite"/></text>`;
      break;
    }
    case "smoke": {
      const a = c || "#c8ccd8", id = fxId();
      const n = N || 9;
      let g = "";
      for (let i = 0; i < n; i++) {
        const x = 120 + rnd() * 60, r = 14 + rnd() * 22, d = 3.2 + rnd() * 2.6, bx = (rnd() * d).toFixed(2);
        g += `<circle cx="${x.toFixed(0)}" cy="150" r="${r.toFixed(0)}" fill="${a}" opacity="0">` +
          `<animate attributeName="cy" values="150;20" dur="${T(d)}" begin="-${bx}s" repeatCount="indefinite"/>` +
          `<animate attributeName="cx" values="${x.toFixed(0)};${(x + 20 + rnd() * 24).toFixed(0)}" dur="${T(d)}" begin="-${bx}s" repeatCount="indefinite"/>` +
          `<animate attributeName="opacity" values="0;.32;.18;0" dur="${T(d)}" begin="-${bx}s" repeatCount="indefinite"/></circle>`;
      }
      inner = `<defs><filter id="${id}"><feGaussianBlur stdDeviation="7"/></filter></defs><g filter="url(#${id})">${g}</g>`;
      break;
    }
    case "candle": {
      const a = c || "#ffb347", b = c2 || "#e8d9b8";
      inner = `<g transform="translate(150 0)">` +
        `<circle cx="0" cy="64" r="34" fill="${a}" opacity=".14"><animate attributeName="r" values="30;38;32;36;30" dur="${T(1.3)}" repeatCount="indefinite"/><animate attributeName="opacity" values=".12;.18;.13;.17;.12" dur="${T(1.3)}" repeatCount="indefinite"/></circle>` +
        `<rect x="-13" y="80" width="26" height="56" rx="4" fill="${b}" opacity=".85"/>` +
        `<rect x="-13" y="80" width="6" height="56" rx="3" fill="#000" opacity=".18"/>` +
        `<line x1="0" y1="80" x2="0" y2="72" stroke="#2a1f10" stroke-width="2"/>` +
        `<g transform="translate(0 74)"><g>` +
        `<animateTransform attributeName="transform" type="scale" values="1 1;.9 1.12;1.06 .94;1 1" dur="${T(.85)}" repeatCount="indefinite"/>` +
        `<ellipse cx="0" cy="-11" rx="8" ry="15" fill="${a}"/><ellipse cx="0" cy="-7" rx="4" ry="8" fill="#fff3c0"/></g></g></g>`;
      break;
    }
    case "lightning": {
      const a = c || "#eaf4ff", b = c2 || "#9ad0ff", id = fxId();
      inner = `<defs><filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>` +
        `<rect x="0" y="0" width="300" height="150" fill="${b}" opacity="0"><animate attributeName="opacity" values="0;0;.55;0;0;0;.32;0;0" keyTimes="0;.32;.34;.37;.5;.62;.64;.67;1" dur="${T(3.6)}" repeatCount="indefinite"/></rect>` +
        `<path d="M172 0 L146 56 L166 58 L128 110 L148 108 L116 150" fill="none" stroke="${a}" stroke-width="3.5" stroke-linejoin="round" filter="url(#${id})" opacity="0">` +
        `<animate attributeName="opacity" values="0;0;1;0;0;0;.8;0;0" keyTimes="0;.32;.34;.37;.5;.62;.64;.67;1" dur="${T(3.6)}" repeatCount="indefinite"/></path>`;
      break;
    }
    case "equalizer": {
      const a = c || "#5cff9a", b = c2 || "#22d3ee", bars = 13, bw = 12, gap = 8, base = 134;
      for (let i = 0; i < bars; i++) {
        const x = 25 + i * (bw + gap);
        const hs = [0, 1, 2, 3, 4].map(() => +(18 + rnd() * 60).toFixed(0));
        const d = 0.7 + rnd() * 0.7, col = i % 2 ? a : b;
        inner += `<rect x="${x}" y="${base - hs[0]}" width="${bw}" height="${hs[0]}" rx="3" fill="${col}" opacity=".85">` +
          `<animate attributeName="height" values="${hs.join(";")};${hs[0]}" dur="${T(d)}" repeatCount="indefinite"/>` +
          `<animate attributeName="y" values="${hs.map((h) => base - h).join(";")};${base - hs[0]}" dur="${T(d)}" repeatCount="indefinite"/></rect>`;
      }
      break;
    }
    case "fog": {
      const a = c || "#c8ccd8", id = fxId();
      let g = "";
      for (let i = 0; i < 6; i++) {
        const y = 40 + rnd() * 80, rx = 60 + rnd() * 70, ry = 16 + rnd() * 16, d = 10 + rnd() * 8, x = rnd() * 300;
        g += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${rx.toFixed(0)}" ry="${ry.toFixed(0)}" fill="${a}" opacity=".12">` +
          `<animateTransform attributeName="transform" type="translate" values="0 0;60 0;-60 0;0 0" dur="${T(d)}" repeatCount="indefinite"/></ellipse>`;
      }
      inner = `<defs><filter id="${id}"><feGaussianBlur stdDeviation="12"/></filter></defs><g filter="url(#${id})">${g}</g>`;
      break;
    }
    case "ai": {
      const a = c || "#ff2a3c", b = c2 || "#ff6a78", id = fxId();
      inner = aiFigureSvg(a, b, id, T, parseInt(p.n || p.density) || 0, rnd);
      break;
    }
    default: {
      const a = c || "#ffc043";
      inner = `<g transform="translate(150 75)"><circle r="10" fill="${a}" opacity=".9"><animate attributeName="r" values="8;13;8" dur="${T(1.4)}" repeatCount="indefinite"/></circle></g>`;
    }
  }
  return `<svg class="fx-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" style="background:${bg}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
}

function aiFigureSvg(a, b, id, T, N, rnd) {
  // Detal'naya figura iz 0/1: static patterns + 2 legkie polosy-skana + letayushchie cifry.
  const F = (n) => n.toFixed(1);
  const bits = (k) => { const o = []; for (let i = 0; i < k; i++) o.push(rnd() > .5 ? "1" : "0"); return o.join(" "); };
  const rowA = bits(12), rowB = bits(12), rowC = bits(12);
  const mon = "ui-monospace,Consolas,monospace";

  const hair = "M121 92 C118 78 122 66 131 60 L127 52 L137 57 L141 47 L149 57 L155 46 L162 57 L172 50 L173 60 C182 66 184 78 179 92 C179 82 176 76 171 72 C165 77 156 79 150 79 C142 79 134 77 128 72 C124 77 121 83 121 92 Z";
  const tuftL = "M121 82 C119 89 121 98 124 103 L128 95 Z";
  const tuftR = "M179 82 C181 89 179 98 176 103 L172 95 Z";
  const earL = "M124 85 C121 85 120 90 121 94 C122 97 124 97 125 95 Z";
  const earR = "M176 85 C179 85 180 90 179 94 C178 97 176 97 175 95 Z";
  const face = "M125 86 C125 74 135 66 150 66 C165 66 175 74 175 86 C176 96 174 106 168 113 C163 118 157 120 150 120 C143 120 137 118 132 113 C126 106 124 96 125 86 Z";
  const neck = "M138 116 L136 128 C135 133 130 136 124 138 L176 138 C170 136 165 133 164 128 L162 116 Z";
  const body = "M124 134 C110 137 98 143 93 154 C90 162 90 176 90 194 L90 246 L210 246 L210 194 C210 176 210 162 207 154 C202 143 190 137 176 134 L150 146 Z";
  const torso = "M112 152 C120 146 130 143 136 142 L150 170 L164 142 C170 143 180 146 188 152 C193 172 194 200 194 246 L106 246 C106 200 107 172 112 152 Z";
  const tee = "M136 138 L150 160 L164 138 L168 146 L150 174 L132 146 Z";
  const lapL = "M130 136 L150 162 L142 176 L116 148 L124 138 Z";
  const lapR = "M170 136 L150 162 L158 176 L184 148 L176 138 Z";
  const collarL = "M124 134 C131 127 139 125 147 131 L150 140 L131 140 Z";
  const collarR = "M176 134 C169 127 161 125 153 131 L150 140 L169 140 Z";

  let fly = "";
  const n = Math.max(8, Math.min(24, N || 16));
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1;
    const sx = 150 + side * (46 + rnd() * 22), sy = 58 + rnd() * 176;
    const dx = side * (18 + rnd() * 32), d = 1.6 + rnd() * 2.2, bx = (rnd() * d).toFixed(2);
    const ch = rnd() > .5 ? "1" : "0", dy = (rnd() * 14 - 7).toFixed(0);
    fly += `<text x="${F(sx)}" y="${F(sy)}" font-family="${mon}" font-size="${F(5.2 + rnd() * 2.8)}" fill="${rnd() > .3 ? a : b}" opacity="0">${ch}` +
      `<animateTransform attributeName="transform" type="translate" values="0 0;${F(dx)} ${dy}" dur="${T(d)}" begin="-${bx}s" repeatCount="indefinite"/>` +
      `<animate attributeName="opacity" values="0;.95;.7;0" dur="${T(d)}" begin="-${bx}s" repeatCount="indefinite"/></text>`;
  }

  const clipShapes = `<path d="${body}"/><path d="${hair}"/><path d="${tuftL}"/><path d="${tuftR}"/><path d="${face}"/><path d="${earL}"/><path d="${earR}"/><path d="${neck}"/>`;

  return `<defs>` +
    `<clipPath id="${id}c">${clipShapes}</clipPath>` +
    `<pattern id="${id}a" width="72" height="9" patternUnits="userSpaceOnUse"><text x="0" y="7" textLength="72" lengthAdjust="spacing" font-family="${mon}" font-size="6.8" fill="${a}" opacity=".9">${rowA}</text></pattern>` +
    `<pattern id="${id}b" width="60" height="7.5" patternUnits="userSpaceOnUse"><text x="0" y="5.8" textLength="60" lengthAdjust="spacing" font-family="${mon}" font-size="5.8" fill="${b}" opacity=".95">${rowB}</text></pattern>` +
    `<pattern id="${id}c" width="84" height="10.5" patternUnits="userSpaceOnUse"><text x="0" y="8" textLength="84" lengthAdjust="spacing" font-family="${mon}" font-size="7.4" fill="${a}" opacity=".55">${rowC}</text></pattern>` +
    `<radialGradient id="${id}r" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${a}" stop-opacity=".42"/><stop offset=".55" stop-color="${a}" stop-opacity=".14"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${b}" stop-opacity="0"/><stop offset=".5" stop-color="${b}" stop-opacity=".34"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></linearGradient>` +
    `</defs>` +
    // halo & glow behind figure
    `<ellipse cx="150" cy="158" rx="140" ry="150" fill="url(#${id}r)"/>` +
    `<g transform="translate(0 12)">` +
    `<ellipse cx="150" cy="244" rx="72" ry="5" fill="${a}" opacity=".28"/>` +
    // shoulders / jacket (dim code)
    `<path d="${body}" fill="#070102" opacity=".72"/>` +
    `<path d="${body}" fill="url(#${id}c)"/>` +
    `<path d="${body}" fill="none" stroke="${a}" stroke-width="3.4" opacity=".10"/>` +
    `<path d="${body}" fill="none" stroke="${a}" stroke-width="1" opacity=".5"/>` +
    // torso front panel (main code)
    `<path d="${torso}" fill="#0a0204" opacity=".55"/>` +
    `<path d="${torso}" fill="url(#${id}a)" opacity=".82"/>` +
    `<path d="${torso}" fill="none" stroke="${a}" stroke-width=".7" opacity=".42"/>` +
    // sleeves seams
    `<path d="M112 168 C108 190 106 220 106 246" fill="none" stroke="#030102" stroke-width="2.6" opacity=".85"/>` +
    `<path d="M112 168 C108 190 106 220 106 246" fill="none" stroke="${a}" stroke-width=".7" opacity=".4"/>` +
    `<path d="M188 168 C192 190 194 220 194 246" fill="none" stroke="#030102" stroke-width="2.6" opacity=".85"/>` +
    `<path d="M188 168 C192 190 194 220 194 246" fill="none" stroke="${a}" stroke-width=".7" opacity=".4"/>` +
    // shoulder seams
    `<path d="M127 136 C114 140 103 145 96 153" fill="none" stroke="#030102" stroke-width="2" opacity=".6"/>` +
    `<path d="M127 136 C114 140 103 145 96 153" fill="none" stroke="${b}" stroke-width=".6" opacity=".5"/>` +
    `<path d="M173 136 C186 140 197 145 204 153" fill="none" stroke="#030102" stroke-width="2" opacity=".6"/>` +
    `<path d="M173 136 C186 140 197 145 204 153" fill="none" stroke="${b}" stroke-width="1" opacity=".5"/>` +
    // jacket folds & pockets
    `<path d="M114 178 C120 185 126 194 128 203 M186 178 C180 185 174 194 172 203 M108 198 C112 203 114 208 115 214" fill="none" stroke="${b}" stroke-width=".65" opacity=".26"/>` +
    `<path d="M110 216 L134 220 M190 216 L166 220" fill="none" stroke="#030102" stroke-width="2.4" opacity=".75"/>` +
    `<path d="M110 218.5 L134 222.5 M190 218.5 L166 222.5" fill="none" stroke="${b}" stroke-width=".55" opacity=".35"/>` +
    // tee
    `<path d="${tee}" fill="#070102" opacity=".55"/>` +
    `<path d="${tee}" fill="url(#${id}b)" opacity=".9"/>` +
    `<path d="${tee}" fill="none" stroke="${b}" stroke-width=".6" opacity=".55"/>` +
    // collar + lapels
    `<path d="${collarL}" fill="#0a0204" opacity=".6"/><path d="${collarL}" fill="url(#${id}c)" opacity=".9"/>` +
    `<path d="${collarR}" fill="#0a0204" opacity=".6"/><path d="${collarR}" fill="url(#${id}c)" opacity=".9"/>` +
    `<path d="${collarL} M124 134 C131 127 139 125 147 131" fill="none" stroke="${a}" stroke-width=".65" opacity=".55"/>` +
    `<path d="${collarR} M176 134 C169 127 161 125 153 131" fill="none" stroke="${a}" stroke-width=".65" opacity=".55"/>` +
    `<path d="${lapL}" fill="#0a0204" opacity=".62"/><path d="${lapL}" fill="url(#${id}a)" opacity=".95"/>` +
    `<path d="${lapR}" fill="#0a0204" opacity=".62"/><path d="${lapR}" fill="url(#${id}a)" opacity=".95"/>` +
    `<path d="${lapL}" fill="none" stroke="${b}" stroke-width=".85" opacity=".72"/>` +
    `<path d="${lapR}" fill="none" stroke="${b}" stroke-width=".85" opacity=".72"/>` +
    // zipper
    `<path d="M150 174 L150 246" fill="none" stroke="#030102" stroke-width="2.4" opacity=".85"/>` +
    `<path d="M150 174 L150 246" fill="none" stroke="${b}" stroke-width=".6" opacity=".55"/>` +
    `<rect x="148.7" y="186" width="2.6" height="5" rx=".8" fill="${b}" opacity=".85"/>` +
    // neck
    `<path d="${neck}" fill="#070102" opacity=".66"/>` +
    `<path d="${neck}" fill="url(#${id}c)"/>` +
    `<path d="${neck}" fill="none" stroke="${a}" stroke-width=".65" opacity=".5"/>` +
    `<path d="M139 121 C140 127 139 132 136 136 M161 121 C160 127 161 132 164 136" fill="none" stroke="${b}" stroke-width=".55" opacity=".38"/>` +
    // ears
    `<path d="${earL}" fill="#070102" opacity=".6"/><path d="${earL}" fill="url(#${id}a)" opacity=".85"/>` +
    `<path d="${earR}" fill="#070102" opacity=".6"/><path d="${earR}" fill="url(#${id}a)" opacity=".85"/>` +
    `<path d="${earL}" fill="none" stroke="${b}" stroke-width=".55" opacity=".5"/>` +
    `<path d="${earR}" fill="none" stroke="${b}" stroke-width=".55" opacity=".5"/>` +
    // face (bright main code)
    `<path d="${face}" fill="#080103" opacity=".66"/>` +
    `<path d="${face}" fill="url(#${id}a)" opacity=".94"/>` +
    `<path d="${face}" fill="none" stroke="${b}" stroke-width=".7" opacity=".55"/>` +
    // hair
    `<path d="${hair}" fill="#070102" opacity=".72"/>` +
    `<path d="${hair}" fill="url(#${id}b)" opacity=".92"/>` +
    `<path d="${tuftL}" fill="#070102" opacity=".6"/><path d="${tuftL}" fill="url(#${id}b)" opacity=".85"/>` +
    `<path d="${tuftR}" fill="#070102" opacity=".6"/><path d="${tuftR}" fill="url(#${id}b)" opacity=".85"/>` +
    `<path d="${hair}" fill="none" stroke="${b}" stroke-width=".6" opacity=".58"/>` +
    `<path d="M128 70 C134 58 142 52 150 52 C160 52 170 58 174 70 M136 64 L140 54 M150 64 L150 52 M163 64 L160 54" fill="none" stroke="${a}" stroke-width=".55" opacity=".5"/>` +
    // brows, eyes, nose, lips (dark cutouts + bright pupils)
    `<path d="M133 83.6 Q140.5 80.4 147.5 84.2 M167 83.6 Q159.5 80.4 152.5 84.2" fill="none" stroke="#040102" stroke-width="2.1" stroke-linecap="round" opacity=".92"/>` +
    `<ellipse cx="141" cy="90" rx="6.4" ry="2.3" fill="#020203" opacity=".92"/>` +
    `<ellipse cx="159" cy="90" rx="6.4" ry="2.3" fill="#020203" opacity=".92"/>` +
    `<circle cx="141.8" cy="90" r="1.25" fill="${b}"/><circle cx="158.2" cy="90" r="1.25" fill="${b}"/>` +
    `<path d="M150 89 L148 102 L151.5 103" fill="none" stroke="#040102" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" opacity=".62"/>` +
    `<path d="M143 111.5 Q150 114.6 157 111.5" fill="none" stroke="#040102" stroke-width="2" stroke-linecap="round" opacity=".82"/>` +
    `<path d="M143.5 113.2 Q150 116 156.5 113.2" fill="none" stroke="${b}" stroke-width=".55" stroke-linecap="round" opacity=".42"/>` +
    `<path d="M130 104 C134 113 142 119 150 120 C158 119 166 113 170 104" fill="none" stroke="${b}" stroke-width=".8" opacity=".52"/>` +
    `<path d="M131 93 C131 98 132 101 134 104 M169 93 C169 98 168 101 166 104" fill="none" stroke="${a}" stroke-width=".55" opacity=".42"/>` +
    // scanning sweeps (only two moving rects in the whole figure)
    `<g clip-path="url(#${id}c)">` +
      `<rect x="-60" y="40" width="52" height="212" fill="url(#${id}s)" opacity=".85"><animateTransform attributeName="transform" type="translate" from="0 0" to="420 0" dur="${T(4.8)}" repeatCount="indefinite"/></rect>` +
      `<rect x="-60" y="40" width="52" height="212" fill="url(#${id}s)" opacity=".7"><animateTransform attributeName="transform" type="translate" from="0 0" to="420 0" dur="${T(4.8)}" begin="-${(2.4).toFixed(2)}s" repeatCount="indefinite"/></rect>` +
    `</g>` +
    `</g>` +
    fly;
}

/* стиль чата от мастера ([[СКИН: accent=#...; bg=#...; ...]]) */
const SKIN_VARS_MAP = { accent: "--accent", accent2: "--accent2", txt: "--txt", muted: "--muted", bg: "--bg", bg2: "--bg2", panel: "--panel", panel2: "--panel2", line: "--line" };
const BG_FX_OK = ["ai", "stars", "rain", "snow", "embers", "fog", "orbit", "radar"];
function skinParse(spec) {
  const raw = String(spec || "").trim();
  if (!raw) return null;
  if (/^(сброс|reset|off|нет|стандарт|default)$/i.test(raw)) return { reset: true };
  const out = {};
  raw.slice(0, 500).split(/[;,]/).forEach((kv) => {
    const i = kv.indexOf("=");
    if (i <= 0) return;
    const k = kv.slice(0, i).trim().toLowerCase();
    const v = kv.slice(i + 1).trim().replace(/^["']|["']$/g, "");
    if (k === "name") { out.name = v.slice(0, 40); return; }
    if (k === "font") { out.font = /serif/i.test(v) ? "serif" : /sans|grotesk|без/i.test(v) ? "sans" : "mono"; return; }
    if (k === "bgfx" || k === "fx-bg" || k === "фон") {
      const vv = v.trim().toLowerCase();
      if (/^(off|0|нет|выкл|none|сброс|пусто)$/.test(vv)) out.bgfx = "";
      else { const canon = FX_ALIASES[vv] || vv; if (BG_FX_OK.includes(canon)) out.bgfx = canon; }
      return;
    }
    if (k === "vignette" || k === "scan" || k === "scanlines") { out[k === "scanlines" ? "scan" : k] = /^(1|on|yes|да|вкл|true)$/i.test(v); return; }
    if (k === "glow") { const n = parseFloat(v); if (isFinite(n)) out.glow = Math.max(0, Math.min(30, n)); return; }
    if (SKIN_VARS_MAP[k]) { const col = fxColor(v, null); if (col && /^#/.test(col)) out[k] = col; return; }
  });
  return Object.keys(out).length ? out : null;
}
function applySkin() {
  const b = document.body;
  for (const k in SKIN_VARS_MAP) b.style.removeProperty(SKIN_VARS_MAP[k]);
  b.style.removeProperty("--glow");
  b.style.fontFamily = "";
  delete b.dataset.skinVignette; delete b.dataset.skinScan; delete b.dataset.skinBgfx;
  const chip = $("#skin-chip");
  const sk = S.chat && S.chat.skin;
  const md = mode();
  // фоновая анимация: из скина, а в режиме «Я — ИИ» включается сама (силуэт из 0 и 1)
  const bgfx = sk && sk.bgfx != null ? sk.bgfx
    : ((md && md.id === "ai" && (!S.chat || S.chat.kind !== "chat")) ? "ai" : "");
  let bgEl = (document.getElementById && document.getElementById("skin-bg")) || null;
  if (!bgEl && document.body && document.body.insertBefore) {
    bgEl = document.createElement("div"); bgEl.id = "skin-bg";
    document.body.insertBefore(bgEl, document.body.firstChild);
  }
  if (bgEl) {
    const want = (bgfx && BG_FX_OK.includes(bgfx)) ? bgfx : "";
    if (bgEl.dataset.fx !== want) {
      bgEl.dataset.fx = want;
      bgEl.innerHTML = want ? fxSvg(want).replace('preserveAspectRatio="xMidYMid meet"', 'preserveAspectRatio="xMidYMid slice"') : "";
    }
    if (want) b.dataset.skinBgfx = want;
  }
  if (!sk) { if (chip) chip.style.display = "none"; return; }
  for (const k in SKIN_VARS_MAP) if (sk[k]) b.style.setProperty(SKIN_VARS_MAP[k], sk[k]);
  if (sk.glow != null) b.style.setProperty("--glow", "0 0 " + sk.glow + "px " + (sk.accent || "currentColor"));
  if (sk.vignette) b.dataset.skinVignette = "1";
  if (sk.scan) b.dataset.skinScan = "1";
  if (sk.font) b.style.fontFamily = sk.font === "serif" ? "Georgia, 'Times New Roman', serif" :
    sk.font === "sans" ? "system-ui, 'Segoe UI', Arial, sans-serif" : "ui-monospace, Consolas, 'Courier New', monospace";
  if (chip) { chip.style.display = "inline-block"; chip.textContent = "🎨" + (sk.name ? " " + sk.name.slice(0, 12) : "");
    chip.title = "Стиль чата" + (sk.name ? ": " + sk.name : "") + " — нажми, чтобы сбросить"; }
}
function pauseBg(pause) {
  // на телефоне фоновая анимация не должна мешать, пока печатается ответ
  try {
    const svg = document.querySelector("#skin-bg svg");
    if (!svg) return;
    if (pause) svg.pauseAnimations(); else svg.unpauseAnimations();
  } catch (e) {}
}
function fxCardEl(spec, onDel) {
  const card = document.createElement("div");
  card.className = "fx";
  card.innerHTML = `<div class="fx-stage">${fxSvg(spec)}</div>
    <div class="fx-bar">
      <button class="fx-btn fx-save" title="Сохранить в коллекцию">★</button>
      <button class="fx-btn fx-del" title="Убрать">✕</button>
    </div>`;
  card.querySelector(".fx-save").onclick = () => {
    SET.fx_saved = SET.fx_saved || [];
    if (!SET.fx_saved.some((x) => x.spec === spec)) SET.fx_saved.unshift({ spec, at: Date.now() });
    SET.fx_saved = SET.fx_saved.slice(0, 30);
    persistSet(); toast("★ Анимация в коллекции");
  };
  card.querySelector(".fx-del").onclick = onDel;
  return card;
}
const FX_TAG_RE = /\[\[\s*(?:FX|ЭФФЕКТ|АНИМАЦИЯ|ANIM)\s*:\s*([\s\S]*?)\]\]/gi;
const SKIN_TAG_RE = /\[\[\s*(?:СКИН|SKIN|СТИЛЬ)\s*:\s*([\s\S]*?)\]\]/gi;
function extractFx(text) {
  const out = []; let m;
  const re = new RegExp(FX_TAG_RE.source, "gi");
  while ((m = re.exec(String(text || "")))) { const s = String(m[1]).trim(); if (s) out.push(s); }
  return out;
}
function removeFxTag(text, spec) {
  const re = new RegExp(FX_TAG_RE.source, "gi");
  return String(text || "").replace(re, (full, inner) => (String(inner).trim() === spec ? "" : full)).replace(/\n{3,}/g, "\n\n").trim();
}
function applySkinTags(text) {
  const c = S.chat; if (!c) return false;
  let changed = false, m;
  const re = new RegExp(SKIN_TAG_RE.source, "gi");
  while ((m = re.exec(String(text || "")))) {
    const raw = String(m[1] || "").trim();
    if (!raw) continue;
    if (/^(сброс|reset|off|нет|стандарт|default)$/i.test(raw)) {
      if (c.skin) { c.skin = null; changed = true; }
      continue;
    }
    const sk = skinParse(raw);
    if (sk && sk.reset) { if (c.skin) { c.skin = null; changed = true; } }
    else if (sk) { c.skin = Object.assign({}, c.skin || {}, sk); changed = true; }
  }
  if (changed) applySkin();
  return changed;
}

/* строчный разбор: блоки — построчно, остальное — абзацами */
const BLOCKS = [
  [/(?:T|TITLE)/i, "t-title"],
  [/(?:CE|CENTER)/i, "t-center"],
  [/(?:S|SYS)/i, "t-sys"],
  [/(?:L|LOG)/i, "t-log"],
  [/(?:W|WARN)/i, "t-warn"],
  [/(?:Q|QUOTE)/i, "t-quote"],
  [/(?:I|ITEM)/i, "t-item"],
  [/(?:TM|TIME)/i, "t-time"],
];
function renderRich(s) {
  let h = esc(s);
  h = h.replace(/\[\[\s*(?:СТАТ|STATE|ЖУРНАЛ|JOURNAL|СТАТ-|STATE-)\s*:\s*[\s\S]*?\]\]/gi, "");
  h = h.replace(/\[\[\s*ART\s*:\s*[\s\S]*?\]\]/gi, "");
  h = h.replace(/\[\[\s*(?:FX|ЭФФЕКТ|АНИМАЦИЯ|ANIM)\s*:\s*[\s\S]*?\]\]/gi, "");
  h = h.replace(/\[\[\s*(?:СКИН|SKIN|СТИЛЬ)\s*:\s*[\s\S]*?\]\]/gi, "");
  h = h.replace(/\[\[\s*BTN\s*:\s*[\s\S]*?\]\]/gi, "");
  h = h.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  h = h.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<i>$2</i>");
  h = h.replace(/`([^`]+)`/g, "<code>$1</code>");
  const out = [];
  let buf = [];
  const flush = () => {
    if (!buf.length) return;
    const raw = buf.join("\n");
    const text = applyInline(raw).replace(/\n/g, "<br>");
    if (/^\s*▸/.test(raw)) out.push(`<p class="master-aside">${text}</p>`);
    else if (/^\s*─/.test(raw)) out.push(`<p class="scene-break">${text}</p>`);
    else out.push(`<p>${text}</p>`);
    buf = [];
  };
  for (const line of h.split("\n")) {
    const t = line.trim();
    if (!t) { flush(); continue; }
    let m;
    if (/^─/.test(t)) { flush(); out.push(`<p class="scene-break">${applyInline(t)}</p>`); continue; }
    if (/^▸/.test(t)) { flush(); out.push(`<p class="master-aside">${applyInline(t)}</p>`); continue; }
    if (/^\[\[HR\]\]$/i.test(t)) { flush(); out.push('<div class="hr"></div>'); continue; }
    const barRx = /\[\[BAR\s*:\s*([^\]]+?)\]\]/gi;
    if (barRx.test(t)) {
      flush();
      let last = 0, bm; barRx.lastIndex = 0;
      while ((bm = barRx.exec(t))) {
        const before = t.slice(last, bm.index).trim();
        if (before) out.push(`<p>${applyInline(before)}</p>`);
        out.push(renderBar(bm[1]));
        last = bm.index + bm[0].length;
      }
      const after = t.slice(last).trim();
      if (after) out.push(`<p>${applyInline(after)}</p>`);
      continue;
    }
    if ((m = t.match(/^\[\[(?:M|MSG)\s*:\s*([\s\S]*?)\]\]$/i))) {
      flush();
      const parts = m[1].split("|"); const nm = parts.shift().trim();
      out.push(`<div class="blk t-msg"><span class="mn">${applyInline(nm)}</span><span>${applyInline(parts.join("|").trim())}</span></div>`);
      continue;
    }
    let hit = null;
    for (const [re, cls] of BLOCKS) {
      const rx = new RegExp("^\\[\\[(?:" + re.source + ")\\s*:\\s*([\\s\\S]*?)\\]\\]$", "i");
      if ((m = t.match(rx))) { hit = `<div class="blk ${cls}">${applyInline(m[1])}</div>`; break; }
    }
    if (hit) { flush(); out.push(hit); continue; }
    buf.push(line);
  }
  flush();
  return out.join("");
}

let autoStick = true; // держимся низа только если игрок сам у низа
function msgNearBottom() {
  const b = $("#messages");
  if (!b) return true;
  return (b.scrollHeight - b.scrollTop - b.clientHeight) < 120;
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
      <div class="body"><div class="text">${renderRich(m.content)}</div><div class="tools"></div></div>`;
    const tools = wrap.querySelector(".tools");
    if (m.role === "assistant") {
      const body = wrap.querySelector(".body");
      for (const spec of extractFx(m.content)) {
        body.insertBefore(fxCardEl(spec, () => {
          m.content = removeFxTag(m.content, spec);
          persist(); renderMessages();
        }), tools);
      }
      if (m.art && m.art.length) {
        for (const url of m.art) {
          const img = document.createElement("img");
          img.className = "art"; img.loading = "lazy"; img.src = url;
          body.insertBefore(img, tools);
        }
      } else if (S.pc && m.artBrief) {
        const gb = document.createElement("button");
        gb.className = "ghost art-btn"; gb.textContent = "🎨 нарисовать сцену";
        gb.onclick = () => genArt(m);
        body.insertBefore(gb, tools);
      }
    }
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
  if (autoStick) box.scrollTop = box.scrollHeight;
  persist();
}

const artBusy = new Set();
async function genArt(m) {
  if (!S.pc || !m || !m.artBrief || (m.art && m.art.length)) return;
  const c = S.chat; if (!c) return;
  const key = c.id + "|" + m.artBrief;
  if (artBusy.has(key)) return;
  artBusy.add(key);
  toast("🎨 рисую сцену…");
  try {
    const r = await fetch("/api/art", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: c.id, brief: m.artBrief }) });
    const d = await r.json();
    if (d && d.path) { m.art = [d.path]; persist(); renderMessages(); }
    else toast("Не удалось нарисовать", true);
  } catch (e) { toast("Рисование доступно только на компе", true); }
  finally { artBusy.delete(key); }
}

function editMsg(i, textEl) {
  const c = S.chat;
  const ta = document.createElement("textarea");
  ta.value = c.messages[i].content;
  ta.style.cssText = "width:100%;min-height:80px;background:var(--panel);color:var(--txt);border:1px solid var(--line);border-radius:8px;padding:8px;font:inherit;";
  textEl.replaceWith(ta);
  ta.focus();
  ta.onblur = () => { c.messages[i].content = ta.value; persist(); renderMessages(); };
}

/* ---------------- Gemini ---------------- */
function genConfig(extra) {
  const gc = { temperature: Number(SET.temperature) || 1.0 };
  if (SET.top_p) gc.topP = Number(SET.top_p);
  if (SET.top_k) gc.topK = Number(SET.top_k);
  if (SET.thinking !== null && SET.thinking !== undefined && SET.thinking !== "")
    gc.thinkingConfig = { thinkingBudget: Number(SET.thinking) };
  return Object.assign(gc, extra || {});
}
const SAFETY = ["HARM_CATEGORY_HARASSMENT", "HARM_CATEGORY_HATE_SPEECH",
  "HARM_CATEGORY_SEXUALLY_EXPLICIT", "HARM_CATEGORY_DANGEROUS_CONTENT"]
  .map((category) => ({ category, threshold: "BLOCK_NONE" }));

function histContent(m) {
  const t = String(m.content || "");
  if (m.role !== "assistant") return t;
  return t.replace(/\[\[\s*BTN\s*:[\s\S]*?\]\]/gi, "").replace(/\n{3,}/g, "\n\n").trim();
}
function geminiContents(c) {
  const out = [];
  const hist = c.messages.slice(-(SET.keep_recent || 24));
  for (const m of hist) out.push({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: histContent(m) }] });
  return out;
}

/* ---- лёгкий поиск по канону (RAG без внешних моделей, не тратит токены) ---- */
const RU_STOP = new Set(("и в во не что он на я с со как а то все она так его но да ты к у же вы за бы по только ее мне было вот от меня еще нет о из ему теперь когда даже ну вдруг ли если уже или ни быть был него до вас нибудь опять уж вам ведь там потом себя ничего ей может они тут где есть надо ней для мы тебя их чем была сам чтоб без будто чего раз тоже себе под будет ж тогда кто этот того потому этого какой совсем ним здесь этом один почти мой тем чтобы нее сейчас были куда зачем всех никогда можно при наконец два об другой хоть после над больше тот через эти нас про всего них какая много разве три эту моя впрочем хорошо свою этой перед иногда лучше чуть том нельзя такой им более всегда конечно всю между").split(" "));
function terms(s) {
  return String(s).toLowerCase().split(/[^a-zа-яё0-9]+/i)
    .filter((w) => w.length > 2 && !RU_STOP.has(w))
    .map((w) => (w.length > 6 ? w.slice(0, 6) : w));
}
function chunkSection(name, text) {
  const parts = String(text).split(/\n{2,}|\n(?=#)/).map((s) => s.trim()).filter(Boolean);
  const out = []; let buf = "";
  for (const p of parts) {
    if ((buf + "\n" + p).length > 420 && buf) { out.push(buf); buf = p; }
    else buf = buf ? buf + "\n" + p : p;
  }
  if (buf) out.push(buf);
  return out.map((c) => ({ name, text: c }));
}
/* кэш нарезки и слов: не пересобираем один и тот же раздел каждый ход (важно для лоров до 30 МБ) */
const _canonCache = new Map();
function clearCanonCache() { _canonCache.clear(); }
function sectionChunks(name, text) {
  const sig = text.length + "|" + text.slice(0, 48) + "|" + text.slice(-48);
  const hit = _canonCache.get(name);
  if (hit && hit.sig === sig) return hit.chunks;
  const chunks = chunkSection(name, text).map((c) => ({ name: c.name, text: c.text, tset: new Set(terms(c.text)) }));
  _canonCache.set(name, { sig, chunks });
  return chunks;
}
function retrieveCanon(sections, query, budget) {
  const qset = new Set(terms(query));
  const chunks = [];
  for (const [n, t] of sections) for (const c of sectionChunks(n, t)) chunks.push(c);
  const picked = new Set();
  // всегда берём первую выдержку каждого раздела (обзор), затем — самые релевантные
  const firstBySec = {}; chunks.forEach((c, i) => { if (!(c.name in firstBySec)) firstBySec[c.name] = i; });
  const scored = chunks.map((c, i) => {
    let sc = 0;
    for (const w of c.tset) if (qset.has(w)) sc++;
    return { i, sc };
  });
  scored.sort((a, b) => b.sc - a.sc);
  const order = [];
  for (const k in firstBySec) order.push(firstBySec[k]);
  for (const s of scored) order.push(s.i);
  let used = 0;
  for (const i of order) {
    if (picked.has(i)) continue;
    const c = chunks[i];
    if (picked.size && used + c.text.length > budget) continue;
    picked.add(i); used += c.text.length;
    if (used >= budget) break;
  }
  const byName = {};
  chunks.forEach((c, i) => { if (picked.has(i)) (byName[c.name] = byName[c.name] || []).push(c.text); });
  return Object.entries(byName).map(([n, arr]) => `## ${n}\n${arr.join("\n\n")}`).join("\n\n");
}

function buildSystem() {
  const c = S.chat, p = SET.prompts, md = mode();
  if (c && c.kind === "chat") {
    const parts = [DEFAULT_CHAT];
    if (c.memory && c.memory.trim()) parts.push("# Память беседы (ранее, кратко)\n" + c.memory.trim());
    if (p.mywishes && p.mywishes.trim()) parts.push("# Пожелания игрока (учитывай естественно, по ходу)\n" + p.mywishes.trim());
    return parts.join("\n\n");
  }
  const parts = [];
  if (p.core && p.core.trim()) parts.push(p.core.trim());
  parts.push(p.gm.trim());
  if (p.limits && p.limits.trim()) parts.push(p.limits.trim());
  if (md && md.atmo) parts.push("# РЕЖИМ: " + md.name + "\n" + md.atmo);
  if (p.style && p.style.trim()) parts.push("# ОБРАЗЦЫ СТИЛЯ (обязательно к соблюдению)\n" + p.style.trim());
  if (md && md.style) parts.push("# ПРИМЕРЫ АТМОСФЕРЫ РЕЖИМА «" + md.name + "»\n" + md.style);
  const pe = c.persona || {};
  const peTxt = Object.entries(pe).filter(([, v]) => v && v.trim())
    .map(([k, v]) => `* ${({ name: "Имя", appearance: "Внешность", character: "Характер", skills: "Умения", goals: "Цели", notes: "Заметки" })[k]}: ${v.trim()}`).join("\n");
  if (peTxt) parts.push("# Персонаж игрока\n" + peTxt);
  const st = c.state && Object.keys(c.state).length
    ? Object.entries(c.state).filter(([, v]) => v !== "" && v != null).map(([k, v]) => `* ${k}: ${v}`).join("\n") : "";
  if (st) parts.push("# Лист персонажа — текущее состояние (меняй служебной строкой [[СТАТ: ключ=значение; …]])\n" + st);
  parts.push("# Ход\nСейчас начинается ход № " + ((c.turn || 0) + 1) + ". Держи нумерацию: в хронике и журнале отмечай события номером хода.");
  const jrec = (c.journal || []).slice(-8);
  if (jrec.length) parts.push("# Журнал — последние записи (для памяти и поиска по ходам)\n" +
    jrec.map((e) => `[Ход ${e.turn}${e.date ? " · " + e.date : ""}] ${e.text}`).join("\n"));
  const off = c.worldOff || [];
  const sections = Object.entries(c.world || {})
    .filter(([n, v]) => v && v.trim() && !off.includes(n))
    .map(([n, v]) => [n, v.trim()]);
  if (sections.length) {
    const total = sections.reduce((a, [, v]) => a + v.length, 0);
    const budget = Number(SET.rag_chars) || 7000;
    const useRag = SET.rag !== false && total > budget;
    let worldTxt;
    if (useRag) {
      const q = (c.messages || []).slice(-6).map((m) => m.content).join(" ");
      worldTxt = retrieveCanon(sections, q, budget);
      parts.push("# Справочник мира — канон (релевантные выдержки; это ЗАКОН, факты верны)\n" +
        "Разделы (##) могут быть из разных игр/вселенных — держи их раздельно, не смешивай факты зря; бери нужное по ситуации.\n" + worldTxt);
    } else {
      worldTxt = sections.map(([n, v]) => `## ${n}\n${v}`).join("\n\n");
      parts.push("# Справочник мира — КАНОН (главный источник фактов)\n" +
        "Разделы (##) могут быть из разных игр/вселенных — держи их раздельно, не смешивай факты зря; бери нужное по ситуации.\n" + worldTxt);
    }
  }
  if (c.memory && c.memory.trim()) parts.push("# Хроника (что уже было)\n" + c.memory.trim());
  const caps = [
    "# Украшения чата (по желанию, не в каждом посте, 1–2 к месту)",
    "- Живая анимация в конце поста: [[FX: пресет | c=#цвет; c2=#цвет2; n=12; speed=1; text=надпись; bg=#фон]]. Пресеты: огонь, искры, дождь, снег, звёзды, неон, скан, радар, портал, пульс, орбита, волна, глитч, дым, свеча, молния, эквалайзер, туман (по-английски: fire, embers, rain, snow, stars, neon, scan, radar, portal, pulse, orbit, wave, glitch, smoke, candle, lightning, equalizer, fog).",
    "- Стиль всего чата под сцену: [[СКИН: name=Название; accent=#…; accent2=#…; bg=#…; bg2=#…; panel=#…; txt=#…; font=serif|mono|sans; glow=0..30; vignette=1; scan=1; bgfx=ai]]. bgfx=ai — живой фон-силуэт из 0 и 1 (ещё: stars, rain, snow, embers, fog, orbit, radar; bgfx=off — убрать). Тёмный фон, светлый читаемый текст; меняй не каждый ход. Сброс: [[СКИН: сброс]].",
  ];
  if (S.pc) caps.push("- Картинка сцены (на ПК): [[ART: краткое описание]] — не чаще одной на пост.");
  parts.push(caps.join("\n"));
  if (p.mywishes && p.mywishes.trim())
    parts.push("# Пожелания игрока (вкус и стиль; вплетай естественно и мимолётно по ходу сцены, не превращая в чеклист)\n" + p.mywishes.trim());
  return parts.join("\n\n");
}
function postHistory() {
  if (S.chat && S.chat.kind === "chat") return "";
  const md = mode();
  const w = SET.prompts.mywishes && SET.prompts.mywishes.trim();
  return [
    SET.prompts.phi && SET.prompts.phi.trim(),
    md && md.phi,
    w ? "Пожелания игрока (из системного промпта) — вплетай естественно, мимолётно, без перечня." : "",
  ].filter(Boolean).join("\n\n");
}
function buildBody() {
  const contents = geminiContents(S.chat);
  const ph = postHistory();
  if (contents.length && ph) contents[contents.length - 1].parts[0].text += "\n\n" + ph;
  return {
    contents,
    generationConfig: genConfig(),
    safetySettings: SAFETY,
    system_instruction: { parts: [{ text: buildSystem() }] },
  };
}

async function geminiStream(onText) {
  if (!SET.key) throw new Error("Не задан API-ключ. Открой «Настройки».");
  const model = SET.model || "gemini-3.5-flash-lite";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${encodeURIComponent(SET.key)}`;
  let res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(buildBody()) });
  if (!res.ok && res.status === 400) {
    const txt = await res.text();
    if (/thinking/i.test(txt) && buildBody().generationConfig.thinkingConfig) {
      const b = buildBody(); delete b.generationConfig.thinkingConfig;
      res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) });
    } else { throw new Error(errMsg(txt)); }
  }
  if (!res.ok) throw new Error(errMsg(await res.text()));
  return pump(res, onText);
}
function errMsg(txt) { try { return "Gemini: " + JSON.parse(txt).error.message; } catch (e) { return "Gemini: " + String(txt).slice(0, 200); } }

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

async function geminiGenerate(system, messages, temperature, maxTokens, extra) {
  const model = SET.model || "gemini-3.5-flash-lite";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(SET.key)}`;
  const make = (withExtra) => Object.assign({
    contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
    generationConfig: { temperature, maxOutputTokens: maxTokens, thinkingConfig: { thinkingBudget: 0 } },
    safetySettings: SAFETY,
    system_instruction: { parts: [{ text: system }] },
  }, withExtra && extra ? extra : {});
  const call = (withExtra) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(make(withExtra)) });
  let res = await call(true);
  if (!res.ok && res.status === 400 && extra) res = await call(false); // grounding не поддержан — пробуем без него
  if (!res.ok) throw new Error(errMsg(await res.text()));
  const data = await res.json();
  try { return (data.candidates[0].content.parts || []).map((p) => p.text || "").join(""); }
  catch (e) { return ""; }
}

/* ---------------- OpenAI-совместимый провайдер (DeepSeek, ProxyAPI, OpenRouter, Groq, Ollama…) ---------------- */
function isOpenAI() { return (SET.provider || "gemini") === "openai"; }
function apiBase() {
  let b = (SET.base_url || "").trim().replace(/\/+$/, "");
  if (!b) b = isOpenAI() ? "https://api.proxyapi.ru/v1" : "https://generativelanguage.googleapis.com";
  // если указали только домен — дописываем /v1 там, где это уместно
  if (isOpenAI() && !/\/v\d+$/.test(b) && !/\/v1\/chat/.test(b)) b += "/v1";
  return b;
}
function oaContents(c) {
  const out = [];
  const hist = c.messages.slice(-(SET.keep_recent || 24));
  for (const m of hist) out.push({ role: m.role === "assistant" ? "assistant" : "user", content: histContent(m) });
  if (out.length) { const ph = postHistory(); if (ph) out[out.length - 1].content += "\n\n" + ph; }
  return out;
}
function oaBody(stream) {
  const b = {
    model: SET.model || "deepseek/deepseek-v4.1-flash",
    messages: [{ role: "system", content: buildSystem() }].concat(oaContents(S.chat)),
    temperature: Number(SET.temperature) || 1.0,
  };
  if (stream) b.stream = true;
  if (SET.top_p) b.top_p = Number(SET.top_p);
  if (SET.reasoning_effort && SET.reasoning_effort.trim()) b.reasoning_effort = SET.reasoning_effort.trim();
  return b;
}
function oaErr(txt) {
  try { const j = JSON.parse(txt); return "API: " + ((j.error && (j.error.message || j.error)) || j.message || txt); }
  catch (e) { return "API: " + String(txt).slice(0, 200); }
}
async function openaiStream(onText) {
  if (!SET.key) throw new Error("Не задан API-ключ. Открой «Настройки».");
  const url = apiBase() + "/chat/completions";
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": "Bearer " + SET.key },
    body: JSON.stringify(oaBody(true)),
  });
  if (!res.ok) throw new Error(oaErr(await res.text()));
  return oaPump(res, onText);
}
async function oaPump(res, onText) {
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
        for (const ch of obj.choices || []) {
          const d = ch.delta || ch.message || {};
          const txt = (typeof d.content === "string") ? d.content
            : (Array.isArray(d.content) ? d.content.map((p) => p.text || "").join("") : "");
          if (txt) { full += txt; onText(full); }
        }
      } catch (e) {}
    }
  }
  return full;
}
async function openaiGenerate(system, messages, temperature, maxTokens) {
  if (!SET.key) throw new Error("Не задан API-ключ. Открой «Настройки».");
  const url = apiBase() + "/chat/completions";
  const body = {
    model: SET.model || "deepseek/deepseek-v4.1-flash",
    messages: [{ role: "system", content: system }].concat(messages.map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.content }))),
    temperature,
  };
  if (maxTokens) body.max_tokens = maxTokens;
  if (SET.reasoning_effort && SET.reasoning_effort.trim()) body.reasoning_effort = SET.reasoning_effort.trim();
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": "Bearer " + SET.key },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(oaErr(await res.text()));
  const data = await res.json();
  try { const msg = data.choices[0].message; return typeof msg.content === "string" ? msg.content : (msg.content || []).map((p) => p.text || "").join(""); }
  catch (e) { return ""; }
}

/* ---- диспетчер: один и тот же контекст, разные провайдеры ---- */
function gmStream(onText) { return isOpenAI() ? openaiStream(onText) : geminiStream(onText); }
function gmGenerate(system, messages, temperature, maxTokens, extra) {
  return isOpenAI() ? openaiGenerate(system, messages, temperature, maxTokens) : geminiGenerate(system, messages, temperature, maxTokens, extra);
}

/* ---- библиотека встроенных вселенных ---- */
async function openLibrary() {
  if (!S.chat) { toast("Сначала создай игру", true); return; }
  const list = $("#library-list");
  list.innerHTML = '<p class="muted" style="padding:10px;">Загружаю список…</p>';
  $("#library").classList.add("open"); $("#library-bg").classList.add("open");
  try {
    const res = await fetch("canon/index.json", { cache: "no-cache" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const items = await res.json();
    list.innerHTML = "";
    items.forEach((it) => {
      const d = document.createElement("div");
      d.className = "mode-card";
      d.innerHTML = `<div class="mi">${it.icon || "📄"}</div><div><div class="mn">${esc(it.title)}</div><div class="mb">${esc(it.note || "")}</div></div>`;
      d.onclick = () => loadLibraryPack(it);
      list.appendChild(d);
    });
  } catch (e) {
    list.innerHTML = '<p class="muted" style="padding:10px;">Не удалось загрузить библиотеку (' + esc(e.message) + '). Нужен интернет.</p>';
  }
}
function closeLibrary() { $("#library").classList.remove("open"); $("#library-bg").classList.remove("open"); }
async function loadLibraryPack(it) {
  closeLibrary();
  if (!S.chat) return;
  try {
    toast("Загружаю «" + it.title + "»…");
    const res = await fetch("canon/" + it.file, { cache: "no-cache" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const text = await res.text();
    saveWorldCur();
    S.chat.world = S.chat.world || {};
    S.chat.world[it.title] = text.trim().slice(0, MAX_SECTION);
    S.worldCur = it.title;
    clearCanonCache();
    persist(); switchTab("world"); renderWorld();
    toast("📚 «" + it.title + "» в Мире — включено в канон");
  } catch (e) { toast("Не вышло: " + e.message, true); }
}

/* ---- подтянуть вселенную в справочник мира ---- */
async function loadUniverse(name, useWeb) {
  if (!SET.key) { toast("Сначала задай API-ключ в «Настройках»", true); return; }
  if (!S.chat) { toast("Сначала создай игру", true); return; }
  toast(useWeb ? "Ищу вселенную в сети…" : "Собираю канон…");
  const sys = "Ты — архивариус сеттингов. Собери ПОДРОБНЫЙ справочник по вселенной для РП-мастера: максимум фактов и " +
    "деталей — имена, места, термины, правила, уклад, отношения, но БЕЗ пересказа сюжета и спойлеров. Тезисно, списками. " +
    "Разделы заголовками ##: «Мир и уклад», «Фон и история», «Законы: магия/технологии/силы», «Фракции и группировки», " +
    "«Ключевые персонажи», «Места», «Термины и понятия», «Тон и атмосфера». До ~7000 знаков. По-русски. Без разметки [[ ]].";
  const user = "Вселенная: " + name + (useWeb ? ". Используй достоверные факты из источников." : "."); 
  let txt = "";
  try {
    txt = await gmGenerate(sys, [{ role: "user", content: user }], 0.5, 8192, useWeb ? { tools: [{ google_search: {} }] } : null);
  } catch (e) { toast(e.message.slice(0, 80), true); return; }
  if (!txt || !txt.trim()) { toast("Пусто. Попробуй другое название", true); return; }
  const key = "Вселенная: " + name;
  S.chat.world = S.chat.world || {};
  S.chat.world[key] = txt.trim().slice(0, 9000);
  S.worldCur = key;
  persist(); renderWorld();
  toast("🌌 «" + name + "» в Мире — включено в канон");
}

/* ---------------- авто-хроника ---------------- */
let memBusy = false;
async function autoMemory() {
  const c = S.chat;
  if (!c || memBusy || !SET.key) return;
  if (c.kind === "chat") return;
  const every = parseInt(SET.mem_every);
  if (!every || every <= 0) return;
  c.memTick = (c.memTick || 0) + 1;
  if (c.memTick < every) { persist(); return; }
  memBusy = true;
  try {
    const clean = (t) => String(t).replace(/\[\[\s*(?:СТАТ|STATE|ЖУРНАЛ|JOURNAL|СТАТ-|STATE-)\s*:\s*[\s\S]*?\]\]/gi, "").trim();
    const recent = c.messages.slice(-every * 2)
      .map((m) => (m.role === "user" ? "ИГРОК" : "МАСТЕР") + ": " + clean(m.content)).join("\n\n");
    const jr = (c.journal || []).slice(-every * 3).map((e) => `Ход ${e.turn}${e.date ? " · " + e.date : ""}: ${e.text}`).join("\n");
    const st = Object.entries(c.state || {}).map(([k, v]) => `${k}: ${v}`).join("; ");
    const sys = "Ты ведёшь хронику ролевой игры (долгая память мастера). Кратко, тезисами, без воды и разметки. " +
      "Сохрани: имена, места, ключевые события, состояния, обещания, угрозы, изменённые факты мира. " +
      "Каждый пункт помечай номером хода [Ход N] и игровой датой, если известна. Убери мелочь. До ~2000 знаков.";
    const user = "ТЕКУЩАЯ ХРОНИКА:\n" + (c.memory || "(пусто)") +
      (st ? "\n\nЛИСТ ПЕРСОНАЖА:\n" + st : "") +
      (jr ? "\n\nЖУРНАЛ СОБЫТИЙ:\n" + jr : "") +
      "\n\nНОВЫЕ ХОДЫ:\n" + recent + "\n\nВерни ОБНОВЛЁННУЮ хронику целиком.";
    const mem = await gmGenerate(sys, [{ role: "user", content: user }], 0.3, 900);
    if (mem && mem.trim()) {
      c.memory = mem.trim().slice(0, 6000);
      c.memTick = 0;
      persist();
      if ($("#tab-memory").classList.contains("active")) $("#mem-text").value = c.memory;
      toast("🧠 хроника обновлена");
    }
  } catch (e) { /* тихо */ }
  finally { memBusy = false; }
}

/* ---------------- отправка ---------------- */
let busy = false;
async function send() {
  if (busy) return;
  const c = S.chat;
  if (!c) { toast("Сначала создай игру", true); return; }
  const text = $("#input").value.trim();
  if (!text) return;
  c.turn = (c.turn || 0) + 1;
  c.messages.push({ id: newId(), role: "user", content: text, ts: Date.now() });
  $("#input").value = "";
  persist(); renderMessages();

  busy = true;
  pauseBg(true);
  const box = $("#messages");
  const wrap = document.createElement("div");
  wrap.className = "msg assistant";
  wrap.innerHTML = `<div class="who">◆</div><div class="body"><div class="text typing"></div><div class="tools"></div></div>`;
  const tEl = wrap.querySelector(".text");
  box.appendChild(wrap);
  autoStick = true;
  box.scrollTop = box.scrollHeight;

  try {
    const full = await gmStream((t) => { tEl.innerHTML = renderRich(t); if (autoStick) box.scrollTop = box.scrollHeight; });
    const am = full.match(/\[\[\s*ART\s*:\s*([\s\S]*?)\]\]/i);
    const aMsg = { id: newId(), role: "assistant", content: full, ts: Date.now() };
    if (am) aMsg.artBrief = am[1].trim();
    c.messages.push(aMsg);
    applyMachineBlocks(full);
    persist();
    wrap.remove(); renderMessages();
    if ($("#tab-journal").classList.contains("active")) renderJournal();
    if ($("#tab-persona").classList.contains("active")) renderState();
    autoMemory();
    if (am && S.pc) genArt(aMsg);
    syncAuto();
  } catch (e) {
    wrap.remove();
    c.messages.push({ id: newId(), role: "assistant", content: "⚠ " + e.message, ts: Date.now() });
    persist(); renderMessages();
    toast(e.message.slice(0, 80), true);
  } finally {
    busy = false;
    pauseBg(false);
  }
}

async function regenerate(i) {
  if (busy) return;
  const c = S.chat;
  c.messages = c.messages.slice(0, i);
  persist(); renderMessages();
  if (c.messages.length && c.messages[c.messages.length - 1].role === "user") await send();
}

/* ---------------- кубы ---------------- */
function rollDice(formula) {
  const m = formula.match(/^(\d*)d(\d+)\s*([+-]\s*\d+)?$/i);
  if (!m) return null;
  const n = parseInt(m[1] || "1"), d = parseInt(m[2]);
  const mod = m[3] ? parseInt(m[3].replace(/\s/g, "")) : 0;
  const rolls = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * d));
  return { formula: formula.replace(/\s/g, ""), rolls, mod, total: rolls.reduce((a, b) => a + b, 0) + mod };
}

/* ---------------- чаты / drawer ---------------- */
function renderChats() {
  const list = $("#chat-list");
  list.innerHTML = "";
  const chats = Object.values(DATA.chats).sort((a, b) => b.ts - a.ts);
  if (!chats.length) { list.innerHTML = '<p class="muted" style="padding:10px;">Пока нет игр.</p>'; return; }
  for (const c of chats) {
    const mm = MODES.find((x) => x.id === c.mode);
    const icon = c.kind === "chat" ? "💬 " : (mm && mm.id !== "base" ? mm.icon + " " : "");
    const d = document.createElement("div");
    d.className = "chat-item" + (c.id === S.id ? " active" : "");
    d.innerHTML = `<div class="t">${icon}${esc(c.title || "Без названия")}</div><div class="p">${esc(brief(c))}</div>`;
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
  autoStick = true;
  $("#chat-title").value = S.chat.title || "";
  applyMode(); applySkin(); renderModeBtn();
  S.worldCur = null;
  clearCanonCache();
  renderMessages(); renderWorld(); renderPersona();
  renderState(); renderJournal();
  $("#mem-text").value = S.chat.memory || "";
  renderChats(); openDrawer(false);
}
function applyMode() { document.body.dataset.mode = (S.chat && S.chat.kind === "chat") ? "base" : (mode() ? mode().id : "base"); }
function renderModeBtn() {
  const b = $("#btn-mode");
  if (!b) return;
  if (S.chat && S.chat.kind === "chat") { b.textContent = "💬 чат"; return; }
  const md = mode();
  b.textContent = "🎭 " + (md && md.id !== "base" ? md.name : "режим");
}

/* ---------------- мир ---------------- */
function worldIsOff(n) { return (S.chat && (S.chat.worldOff || []).includes(n)); }
function updateWorldToggle() {
  const b = $("#btn-world-toggle");
  if (!b) return;
  if (!S.chat || !S.worldCur) { b.textContent = "◉ в канон"; return; }
  b.textContent = worldIsOff(S.worldCur) ? "○ выкл (не грузится)" : "◉ в канон";
}
function renderWorld() {
  const w = S.chat ? S.chat.world : {};
  const list = $("#world-list");
  list.innerHTML = "";
  const names = Object.keys(w);
  if (!names.length) { S.worldCur = null; $("#world-name").value = ""; $("#world-text").value = ""; updateWorldToggle(); return; }
  if (!S.worldCur || !(S.worldCur in w)) S.worldCur = names[0];
  for (const n of names) {
    const b = document.createElement("button");
    b.textContent = (worldIsOff(n) ? "○ " : "") + n;
    b.className = (n === S.worldCur ? "active" : "") + (worldIsOff(n) ? " off" : "");
    b.onclick = () => { saveWorldCur(); S.worldCur = n; renderWorld(); };
    list.appendChild(b);
  }
  $("#world-name").value = S.worldCur || "";
  const full = w[S.worldCur] || "";
  if (full.length > BIG_EDIT) {
    S.worldBig = true;
    $("#world-text").value = "";
    $("#world-text").disabled = true;
    $("#world-text").placeholder = "Большой раздел (" + Math.round(full.length / 1024) + " КБ). В промпт идёт через поиск (RAG). Редактор отключён, чтобы не тормозить.";
  } else {
    S.worldBig = false;
    $("#world-text").disabled = false;
    $("#world-text").value = full;
    $("#world-text").placeholder = "Канон мира. Факты тезисно. Мастер считает это законом.";
  }
  updateWorldToggle();
}
function saveWorldCur() {
  if (!S.chat || !S.worldCur) return;
  if (!(S.chat.world && S.worldCur in S.chat.world)) return;
  if (S.worldBig && S.worldCur) return; // большой раздел не редактируется в поле
  S.chat.world[S.worldCur] = $("#world-text").value;
  clearCanonCache();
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

/* ---------------- лист персонажа (авто) + журнал ---------------- */
function parseStateBlocks(text) {
  const res = { sets: [], dels: [], journal: [] };
  let m;
  const reSet = /\[\[\s*(?:СТАТ|STATE)\s*:\s*([\s\S]*?)\]\]/gi;
  while ((m = reSet.exec(text))) {
    m[1].split(/\s*;\s*|\n/).forEach((part) => {
      part = part.trim(); if (!part) return;
      const mm = part.match(/^(.+?)\s*[=:]\s*([\s\S]*)$/);
      if (mm) res.sets.push([mm[1].trim(), mm[2].trim()]);
      else if (/^-\s*(.+)$/.test(part)) res.dels.push(part.replace(/^-\s*/, "").trim());
    });
  }
  const reDel = /\[\[\s*(?:СТАТ-|STATE-)\s*:\s*([^\]]+?)\]\]/gi;
  while ((m = reDel.exec(text))) m[1].split(/\s*[;,]\s*/).forEach((k) => { if (k.trim()) res.dels.push(k.trim()); });
  const reJ = /\[\[\s*(?:ЖУРНАЛ|JOURNAL)\s*:\s*([^\]]+?)\]\]/gi;
  while ((m = reJ.exec(text))) if (m[1].trim()) res.journal.push(m[1].trim());
  return res;
}
function applyMachineBlocks(text) {
  const c = S.chat; if (!c) return false;
  const skinChanged = applySkinTags(text);
  const r = parseStateBlocks(text);
  if (!r.sets.length && !r.dels.length && !r.journal.length) return skinChanged;
  c.state = c.state || {};
  for (const [k, v] of r.sets) c.state[k] = v;
  for (const k of r.dels) delete c.state[k];
  c.journal = c.journal || [];
  const date = c.state["Дата"] || c.state["Время"] || "";
  for (const t of r.journal) c.journal.push({ turn: c.turn || 0, date, text: t, ts: Date.now() });
  return true;
}
function renderState() {
  const box = $("#state-list"); if (!box) return;
  box.innerHTML = "";
  const s = (S.chat && S.chat.state) || {};
  const keys = Object.keys(s);
  if (!keys.length) { box.innerHTML = '<p class="muted">Пока пусто. Мастер заполнит по ходу игры (здоровье, деньги, локация, дата…).</p>'; return; }
  keys.forEach((k) => {
    const d = document.createElement("div"); d.className = "staterow";
    const ki = document.createElement("input"); ki.className = "sk"; ki.value = k;
    const vi = document.createElement("input"); vi.className = "sv"; vi.value = s[k];
    const del = document.createElement("button"); del.className = "ghost sdel"; del.textContent = "✕";
    const commit = () => {
      if (!S.chat) return;
      const nk = ki.value.trim(), nv = vi.value;
      if (!nk) return;
      if (nk !== k) { delete S.chat.state[k]; }
      S.chat.state[nk] = nv; persist();
    };
    ki.onchange = commit; vi.onchange = commit;
    del.onclick = () => { if (S.chat) { delete S.chat.state[k]; persist(); renderState(); } };
    d.append(ki, vi, del); box.appendChild(d);
  });
}
function renderJournal() {
  const box = $("#journal-list"); if (!box) return;
  box.innerHTML = "";
  const j = (S.chat && S.chat.journal) || [];
  if (!j.length) { box.innerHTML = '<p class="muted">Пока пусто. Ходы, кубы и важные события будут копиться здесь.</p>'; return; }
  j.slice().reverse().forEach((e, ri) => {
    const idx = j.length - 1 - ri;
    const d = document.createElement("div"); d.className = "jrow";
    const meta = (e.turn ? "Ход " + e.turn : "") + (e.date ? " · " + e.date : "");
    d.innerHTML = `<span class="jmeta">${esc(meta)}</span><span class="jtext">${esc(e.text)}</span>`;
    const del = document.createElement("button"); del.className = "ghost jdel"; del.textContent = "✕";
    del.onclick = () => { S.chat.journal.splice(idx, 1); persist(); renderJournal(); };
    d.appendChild(del);
    box.appendChild(d);
  });
}
function addJournalEntry(text) {
  if (!S.chat) return;
  S.chat.journal = S.chat.journal || [];
  const date = (S.chat.state && (S.chat.state["Дата"] || S.chat.state["Время"])) || "";
  S.chat.journal.push({ turn: S.chat.turn || 0, date, text, ts: Date.now() });
  persist();
  if ($("#tab-journal").classList.contains("active")) renderJournal();
}

/* ---------------- режимы (UI) ---------------- */
let modesForNew = false;
function openModes(forNew) {
  modesForNew = forNew;
  renderModes();
  $("#modes").classList.add("open");
  $("#modes-bg").classList.add("open");
}
function closeModes() {
  $("#modes").classList.remove("open");
  $("#modes-bg").classList.remove("open");
}
function renderModes() {
  const list = $("#modes-list");
  list.innerHTML = "";
  const cur = S.chat ? S.chat.mode : null;
  const isChat = S.chat && S.chat.kind === "chat";
  // «Обычный чат» — без ролевой игры
  const dc = document.createElement("div");
  dc.className = "mode-card" + (!modesForNew && isChat ? " active" : "");
  dc.innerHTML = `<div class="mi">💬</div><div><div class="mn">Обычный чат</div><div class="mb">Просто поговорить и спросить что угодно. Без ролевой игры, мира и персонажей.</div></div>`;
  dc.onclick = () => chooseMode("chat");
  list.appendChild(dc);
  for (const m of MODES) {
    const active = modesForNew ? (m.id === "base" && !isChat) : (cur === m.id && !isChat);
    const d = document.createElement("div");
    d.className = "mode-card" + (active ? " active" : "");
    d.innerHTML = `<div class="mi">${m.icon}</div><div><div class="mn">${m.name}</div><div class="mb">${m.blurb}</div></div>`;
    d.onclick = () => chooseMode(m.id);
    list.appendChild(d);
  }
}
function chooseMode(id) {
  closeModes();
  if (id === "chat") {
    if (modesForNew) { const c = newChat("chat"); c.title = "Чат"; persist(); openChat(c.id); openDrawer(true); }
    else if (S.chat) { S.chat.kind = "chat"; persist(); applyMode(); renderModeBtn(); renderChats(); toast("💬 Обычный чат"); }
    return;
  }
  if (modesForNew) {
    const c = newChat(); c.mode = id; persist(); openChat(c.id); openDrawer(true);
  } else if (S.chat) {
    S.chat.kind = "rp"; S.chat.mode = id; persist(); applyMode(); renderModeBtn(); renderChats();
    toast("Режим: " + (MODES.find((x) => x.id === id) || {}).name);
  }
}

/* ---------------- промпты / настройки ---------------- */
function renderPrompts() {
  $("#pr-wishes").value = SET.prompts.mywishes || "";
  $("#pr-core").value = SET.prompts.core || "";
  $("#pr-gm").value = SET.prompts.gm || "";
  $("#pr-limits").value = SET.prompts.limits || "";
  $("#pr-style").value = SET.prompts.style || "";
  $("#pr-phi").value = SET.prompts.phi || "";
}
function saveConn(notify) {
  const name = $("#s-connname").value.trim();
  if (!name) { toast("Дай название подключению", true); return false; }
  const key = $("#s-key").value.trim();
  SET.conns = SET.conns || [];
  let c = SET.conns.find((x) => x.name === name);
  if (!c) { c = { name }; SET.conns.push(c); }
  c.provider = $("#s-provider").value || "gemini";
  c.base_url = $("#s-base").value.trim();
  c.model = $("#s-model").value.trim();
  if (key) c.key = key;
  SET.conn = name;
  persistSet(); renderConns(); $("#s-conn").value = name;
  return true;
}
function renderConns() {
  const sel = $("#s-conn");
  sel.innerHTML = '<option value="">— мои подключения —</option>';
  (SET.conns || []).forEach((c) => {
    const o = document.createElement("option");
    o.value = c.name;
    o.textContent = c.name + (c.model ? " · " + c.model : "");
    sel.appendChild(o);
  });
  sel.value = SET.conn || "";
}
async function checkKey() {
  const st = $("#key-status");
  const typed = ($("#s-key").value || "").trim();
  const key = typed || SET.key || "";
  if (!key) { toast("Сначала вставь ключ", true); return; }
  const provider = ($("#s-provider") && $("#s-provider").value) || SET.provider || "gemini";
  const base = ((($("#s-base") && $("#s-base").value.trim()) || SET.base_url || "")).replace(/\/+$/, "");
  const model = ((($("#s-model") && $("#s-model").value.trim()) || SET.model || "")).trim() || "deepseek/deepseek-v4.1-flash";
  const say = (t, isErr) => { if (st) { st.textContent = t; st.className = isErr ? "err" : "muted"; } };
  say("проверяю ключ…", false);
  try {
    let r, label;
    if (provider === "openai") {
      if (!base) throw new Error("пустой Base URL");
      const url = (/\/v\d+$/.test(base) ? base : base + "/v1") + "/chat/completions";
      r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
        body: JSON.stringify({ model, messages: [{ role: "user", content: "ping" }], max_tokens: 16, stream: false }) });
      label = new URL(url).host;
    } else {
      r = await fetch("https://generativelanguage.googleapis.com/v1beta/models?key=" + encodeURIComponent(key));
      label = "generativelanguage.googleapis.com";
    }
    if (r.ok) {
      say("✔ ключ рабочий (" + label + (typed ? "; не забудь «Сохранить настройки»" : "") + ")", false);
      toast("Ключ рабочий ✔");
      return;
    }
    let msg = "";
    try { const j = await r.json(); msg = (j.error && (j.error.message || (typeof j.error === "string" ? j.error : ""))) || ""; } catch (e) {}
    const bad = (r.status === 401 || r.status === 403);
    say("✖ " + label + ": " + r.status + (bad ? " — ключ не подходит" : (msg ? " — " + String(msg).slice(0, 90) : "")), true);
    toast("Ключ не прошёл", true);
  } catch (e) {
    say("✖ не смог проверить: " + String(e.message || e).slice(0, 90), true);
    toast("Ошибка проверки ключа", true);
  }
}
function renderSavedFx() {
  const box = $("#fx-saved-list"); if (!box) return;
  box.innerHTML = "";
  const arr = SET.fx_saved || [];
  if (!arr.length) { box.innerHTML = '<p class="muted">Пока пусто — сохраняй ★ понравившиеся эффекты из чата.</p>'; return; }
  arr.forEach((x, idx) => {
    const card = fxCardEl(x.spec, () => { SET.fx_saved.splice(idx, 1); persistSet(); renderSavedFx(); });
    const sv = card.querySelector(".fx-save");
    sv.textContent = "↪"; sv.title = "Вставить в сообщение";
    sv.onclick = () => {
      const inp = $("#input");
      inp.value = (inp.value ? inp.value.replace(/\s+$/, "") + " " : "") + "[[FX: " + x.spec + "]]";
      switchTab("chat"); inp.focus(); toast("Тег эффекта вставлен в поле ввода");
    };
    box.appendChild(card);
  });
}
function renderSettings() {
  $("#s-provider").value = SET.provider || "gemini";
  $("#s-model").value = SET.model || "";
  $("#s-base").value = SET.base_url || "";
  $("#s-reason").value = SET.reasoning_effort || "";
  $("#s-key").placeholder = SET.key ? "ключ сохранён — вставь новый, чтобы заменить" : "вставь ключ";
  $("#s-key").value = "";
  const ks = $("#key-status");
  if (ks) {
    if (!SET.key) { ks.textContent = "ключ ещё не введён"; ks.className = "err"; }
    else {
      let host = "";
      try { host = new URL(SET.base_url || "").host; } catch (e) { host = SET.base_url || ""; }
      ks.textContent = "ключ сохранён · используется с: " + (host || "провайдер не настроен");
      ks.className = "muted";
    }
  }
  renderConns();
  const b = ($("#s-base").value || "");
  if (/proxyapi/.test(b)) $("#s-preset").value = "proxyapi";
  else if (/deepseek\.com/.test(b)) $("#s-preset").value = "deepseek";
  else if (/openrouter/.test(b)) $("#s-preset").value = "openrouter";
  else if (/groq/.test(b)) $("#s-preset").value = "groq";
  else if (/11434/.test(b)) $("#s-preset").value = "ollama";
  else if (/generativelanguage/.test(b)) $("#s-preset").value = "gemini";
  $("#s-temp").value = SET.temperature ?? 1.05;
  $("#s-topp").value = SET.top_p ?? "";
  $("#s-topk").value = SET.top_k ?? "";
  $("#s-think").value = SET.thinking ?? 0;
  $("#s-keep").value = SET.keep_recent ?? 24;
  $("#s-memevery").value = SET.mem_every ?? 6;
  $("#s-rag").checked = SET.rag !== false;
  $("#s-ragchars").value = SET.rag_chars ?? 7000;
  // синхронизация
  $("#s-sync-token").value = "";
  $("#s-sync-token").placeholder = SET.sync_token ? "токен задан (оставь пустым, чтобы не менять)" : "ghp_… вставь токен";
  $("#s-sync-repo").value = SET.sync_repo || "";
  $("#s-sync-auto").checked = SET.sync_auto !== false;
  const ss = $("#sync-status");
  if (ss) {
    ss.textContent = syncToken()
      ? "готово: " + syncRepo() + (SET.sync_auto !== false ? " · авто-синк" : " · вручную")
      : "ещё не синхронизировалось";
  }
  renderSavedFx();
}

/* ---------------- вкладки ---------------- */
function switchTab(name) {
  $$("#tabs button").forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
  $$(".tab").forEach((t) => t.classList.toggle("active", t.id === "tab-" + name));
  if (name === "prompts") renderPrompts();
  if (name === "settings") renderSettings();
  if (name === "persona") { renderPersona(); renderState(); }
  if (name === "journal") renderJournal();
  if (name === "memory" && S.chat) $("#mem-text").value = S.chat.memory || "";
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
      if (o.settings) { SET = Object.assign({}, DEFAULT_SETTINGS, o.settings); migratePrompts(o.settings); persistSet(); }
      S.id = null; S.chat = null; renderChats();
      const ids = Object.keys(DATA.chats).sort((a, b) => DATA.chats[b].ts - DATA.chats[a].ts);
      if (ids.length) openChat(ids[0]); else renderMessages();
      toast("Импортировано");
    } catch (e) { toast("Плохой файл: " + e.message, true); }
  };
  r.readAsText(file);
}

/* ================= синхронизация с GitHub (общий приватный файл) =================
   Один файл в приватном репозитории. Оба устройства (телефон и комп) кладут туда
   снимок и забирают чужой. Каждая игра — по времени: чья версия свежее, та и берётся.
   Ключи и промпты тоже синхронятся. Токен хранится только у тебя (в этом браузере).
================================================================================== */
const GH_API = "https://api.github.com";
let syncBusy = false;

function syncToken() { return String(SET.sync_token || "").trim(); }
function syncRepo() { return String(SET.sync_repo || "").trim().replace(/^\/+|\/+$/g, ""); }
function syncPath() { return String(SET.sync_path || "vard-sync.json").trim(); }

function b64enc(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = ""; for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}
function b64dec(b64) {
  const bin = atob(String(b64).replace(/\s/g, ""));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder("utf-8").decode(bytes);
}
function hmNow() { const d = new Date(); const z = (n) => String(n).padStart(2, "0"); return z(d.getHours()) + ":" + z(d.getMinutes()); }

async function ghReq(method, path, body) {
  const r = await fetch(GH_API + path, {
    method,
    headers: Object.assign({
      "Authorization": "Bearer " + syncToken(),
      "Accept": "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    }, body ? { "Content-Type": "application/json" } : {}),
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  let j = null; try { j = await r.json(); } catch (e) {}
  return { ok: r.ok, status: r.status, json: j };
}

async function ghEnsureRepo() {
  const repo = syncRepo();
  if (!repo || repo.indexOf("/") < 0) throw new Error("Укажи репозиторий вида «логин/vard-sync»");
  let r = await ghReq("GET", "/repos/" + repo);
  if (r.ok) return;
  if (r.status === 404) {
    const name = repo.split("/")[1];
    const c = await ghReq("POST", "/user/repos", { name, private: true, auto_init: true, description: "Vard — синхронизация между устройствами" });
    if (c.ok || c.status === 422) return;
    throw new Error("Не создать репозиторий: " + ((c.json && c.json.message) || c.status));
  }
  if (r.status === 401) throw new Error("Токен неверный или истёк");
  if (r.status === 403) throw new Error("Токену не хватает прав (нужно «repo»)");
  throw new Error("GitHub: " + ((r.json && r.json.message) || r.status));
}

async function ghGetFile() {
  const r = await ghReq("GET", "/repos/" + syncRepo() + "/contents/" + syncPath());
  if (r.status === 404) return { doc: null, sha: null };
  if (!r.ok) throw new Error("Чтение: " + ((r.json && r.json.message) || r.status));
  let doc = null;
  try { doc = JSON.parse(b64dec(r.json.content || "")); } catch (e) {}
  return { doc, sha: r.json.sha };
}

async function ghPutFile(doc, sha) {
  const body = { message: "sync " + new Date().toISOString(), content: b64enc(JSON.stringify(doc)) };
  if (sha) body.sha = sha;
  const r = await ghReq("PUT", "/repos/" + syncRepo() + "/contents/" + syncPath(), body);
  if (r.ok) return true;
  if (r.status === 409 || r.status === 422) return false; // конфликт — перечитаем и повторим
  throw new Error("Запись: " + ((r.json && r.json.message) || r.status));
}

function chatUpdated(c) {
  let t = c.updatedAt || 0;
  if (c.ts && c.ts > t) t = c.ts;
  for (const m of (c.messages || [])) if (m.ts && m.ts > t) t = m.ts;
  return t;
}

function localSnapshot() {
  const chats = {};
  for (const id in DATA.chats) {
    const c = DATA.chats[id];
    chats[id] = Object.assign({}, c, { updatedAt: chatUpdated(c) });
  }
  return {
    v: 1,
    updatedAt: Date.now(),
    settings: {
      updatedAt: SET.sync_at || 0,
      key: SET.key || "", provider: SET.provider || "", base_url: SET.base_url || "",
      model: SET.model || "", reasoning_effort: SET.reasoning_effort || "",
      temperature: SET.temperature, top_p: SET.top_p, top_k: SET.top_k,
      keep_recent: SET.keep_recent, mem_every: SET.mem_every,
      rag: SET.rag, rag_chars: SET.rag_chars, conns: SET.conns || [],
      prompts: SET.prompts || {}, prompts_v: SET.prompts_v || PROMPTS_V, fx_saved: SET.fx_saved || [],
    },
    chats,
  };
}

function mergeDocs(local, remote) {
  const out = { v: 1, updatedAt: Date.now(), chats: {}, settings: null };
  const lc = (local && local.chats) || {}, rc = (remote && remote.chats) || {};
  const ids = new Set(Object.keys(lc).concat(Object.keys(rc)));
  ids.forEach((id) => {
    const a = lc[id], b = rc[id];
    if (a && b) out.chats[id] = chatUpdated(a) >= chatUpdated(b) ? a : b;
    else out.chats[id] = a || b;
  });
  const ls = (local && local.settings) || { updatedAt: 0 };
  const rs = (remote && remote.settings) || { updatedAt: 0 };
  out.settings = ((ls.updatedAt || 0) >= (rs.updatedAt || 0)) ? ls : rs;
  // «Мои пожелания» — текст игрока, его не затираем пустым с другой стороны (например, после миграции промптов)
  const lw = ((ls.prompts || {}).mywishes || "").trim();
  const rw = ((rs.prompts || {}).mywishes || "").trim();
  if (out.settings && !(((out.settings.prompts || {}).mywishes || "").trim())) {
    const ow = (out.settings === ls ? rw : lw);
    if (ow) {
      const src = out.settings === ls ? rs.prompts.mywishes : ls.prompts.mywishes;
      out.settings = Object.assign({}, out.settings, {
        prompts: Object.assign({}, out.settings.prompts || {}, { mywishes: src }),
      });
    }
  }
  return out;
}

function applySyncedDoc(doc) {
  if (!doc) return;
  DATA.chats = DATA.chats || {};
  for (const id in (doc.chats || {})) {
    const c = doc.chats[id];
    DATA.chats[id] = Object.assign({}, DATA.chats[id] || {}, c);
    if (!DATA.chats[id].kind) DATA.chats[id].kind = "rp";
    DATA.chats[id].state = DATA.chats[id].state || {};
    DATA.chats[id].journal = DATA.chats[id].journal || [];
  }
  const s = doc.settings || {};
  if ((s.updatedAt || 0) >= (SET.sync_at || 0)) {
    const keys = ["provider", "base_url", "model", "reasoning_effort", "temperature",
      "top_p", "top_k", "keep_recent", "mem_every", "rag", "rag_chars"];
    for (const k of keys) if (s[k] !== undefined) SET[k] = s[k];
    if (s.key) SET.key = s.key;                 // пустым не затираем уже введённый ключ
    if (Array.isArray(s.conns) && s.conns.length) SET.conns = s.conns;
    if (Array.isArray(s.fx_saved) && s.fx_saved.length) SET.fx_saved = s.fx_saved;
    if (s.prompts) SET.prompts = Object.assign({}, SET.prompts, s.prompts);
    SET.sync_at = s.updatedAt || 0;
    if ((s.prompts_v || 0) < PROMPTS_V) {
      // со старого устройства пришли длинные старые промпты — обновляем и просим синк залить новые
      SET.prompts_v = s.prompts_v || 0;
      migratePrompts({ prompts_v: SET.prompts_v });
      SET.sync_at = Date.now();
    }
  }
  persist(); persistSet();
}

function refreshAfterSync() {
  renderChats();
  if (S.id && DATA.chats[S.id]) openChat(S.id);
  else { const ids = Object.keys(DATA.chats).sort((a, b) => DATA.chats[b].ts - DATA.chats[a].ts); if (ids.length) openChat(ids[0]); }
  if ($("#tab-settings").classList.contains("active")) renderSettings();
  if ($("#tab-prompts").classList.contains("active")) renderPrompts();
}

async function syncNow(mode) {
  if (syncBusy) return;
  // если открыты настройки — подхватываем только что введённые поля, чтобы не заставлять жать «Сохранить»
  if ($("#tab-settings").classList.contains("active")) {
    const tEl = $("#s-sync-token"), rEl = $("#s-sync-repo"), aEl = $("#s-sync-auto");
    if (tEl && tEl.value.trim()) SET.sync_token = tEl.value.trim();
    if (rEl && rEl.value.trim()) SET.sync_repo = rEl.value.trim();
    if (aEl) SET.sync_auto = aEl.checked;
    persistSet();
  }
  if (!syncToken()) { toast("Сначала вставь GitHub-токен", true); return; }
  const st = $("#sync-status");
  const say = (t) => { if (st) st.textContent = t; };
  syncBusy = true;
  say("Синхронизирую…");
  try {
    await ghEnsureRepo();
    let g = await ghGetFile();
    let merged = g.doc ? mergeDocs(localSnapshot(), g.doc) : localSnapshot();
    applySyncedDoc(merged);
    merged = localSnapshot();
    refreshAfterSync();
    if (mode === "pull") { say("Скачано ✔ " + hmNow()); toast("Скачано ✔"); return; }
    let ok = await ghPutFile(merged, g.sha);
    for (let i = 0; !ok && i < 3; i++) {
      const gg = await ghGetFile();
      merged = mergeDocs(localSnapshot(), gg.doc || merged);
      applySyncedDoc(merged);
      ok = await ghPutFile(merged, gg.sha);
    }
    if (ok) SET.sync_at = merged.settings && merged.settings.updatedAt || SET.sync_at;
    persistSet();
    say((ok ? "Синхронизировано ✔ " : "Не удалось залить ") + hmNow());
    toast(ok ? "Синхронизировано ✔" : "Не удалось залить", !ok);
  } catch (e) {
    say("Ошибка: " + e.message);
    toast(e.message.slice(0, 90), true);
  } finally { syncBusy = false; }
}
function syncAuto() { if (SET.sync_auto && syncToken() && !syncBusy) syncNow("both"); }
function syncSoon() { if (SET.sync_auto && syncToken()) setTimeout(() => { if (!syncBusy) syncNow("both"); }, 700); }

/* ---------------- init ---------------- */
async function init() {
  await loadData();
  // режим ПК: если страницу отдаёт локальный сервер — доступна рисовка
  try {
    const pr = await fetch("/api/pc", { cache: "no-store" });
    if (pr.ok) { const pd = await pr.json(); S.pc = !!(pd && pd.pc); }
  } catch (e) { S.pc = false; }
  try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) {}
  $$("#tabs button").forEach((b) => (b.onclick = () => switchTab(b.dataset.tab)));

  $("#btn-menu").onclick = () => openDrawer(true);
  $("#btn-drawer-close").onclick = () => openDrawer(false);
  $("#drawer-bg").onclick = () => openDrawer(false);
  $("#btn-new").onclick = () => openModes(true);
  $("#chat-title").oninput = () => { if (S.chat) { S.chat.title = $("#chat-title").value; persist(); renderChats(); } };

  $("#btn-send").onclick = send;
  $("#messages").addEventListener("click", (e) => {
    const b = e.target.closest ? e.target.closest("button.act") : null;
    if (!b) return;
    if (busy) { toast("Мастер ещё отвечает…"); return; }
    $("#input").value = b.dataset.act || b.textContent || "";
    send();
  });
  $("#messages").addEventListener("scroll", () => { autoStick = msgNearBottom(); });
  document.body.classList.toggle("zen", !!SET.zen);
  $("#btn-zen").onclick = () => {
    document.body.classList.toggle("zen");
    SET.zen = document.body.classList.contains("zen");
    persistSet();
  };
  const skinChip = $("#skin-chip");
  if (skinChip) skinChip.onclick = () => {
    if (!S.chat || !S.chat.skin) return;
    S.chat.skin = null; persist(); applySkin(); toast("Стиль чата сброшен");
  };
  $("#input").addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.isComposing || e.keyCode === 229) return;
    if (e.shiftKey) return; // Shift+Enter — перенос строки
    e.preventDefault();
    send();
  });
  $("#btn-mode").onclick = () => openModes(false);
  $("#btn-dice").onclick = () => {
    const f = prompt("Формула кубов, напр. 2d6+1", "2d6");
    if (!f) return;
    const r = rollDice(f);
    if (!r) { toast("Не понял формулу", true); return; }
    const line = `▚ ${r.formula} → [${r.rolls.join(", ")}]${r.mod ? (r.mod > 0 ? " + " + r.mod : " - " + Math.abs(r.mod)) : ""} = ${r.total}`;
    $("#input").value = line;
    addJournalEntry(line);
    $("#input").focus();
  };

  $("#btn-world-save").onclick = () => {
    if (!S.chat) return;
    const name = $("#world-name").value.trim();
    if (!name) { toast("Нужно название раздела", true); return; }
    if (S.worldCur && S.worldCur !== name) {
      const v = S.chat.world[S.worldCur];
      delete S.chat.world[S.worldCur];
      S.chat.world[name] = S.worldBig ? v : $("#world-text").value;
    } else if (!S.worldBig) {
      S.chat.world[name] = $("#world-text").value;
    }
    S.worldCur = name; clearCanonCache(); persist();
    renderWorld(); toast("Раздел сохранён");
  };
  $("#btn-world-new").onclick = () => {
    const n = prompt("Название нового раздела", "lore.md");
    if (!n) return;
    if (S.chat) { saveWorldCur(); S.chat.world[n] = S.chat.world[n] || ""; S.worldCur = n; persist(); renderWorld(); }
  };
  $("#btn-world-load").onclick = async () => {
    if (!S.chat) { toast("Сначала создай игру", true); return; }
    saveWorldCur();
    const n = prompt("Вселенная — название (напр. «Иллюзия обмана», Warhammer 40k, SCP):", "");
    if (!n || !n.trim()) return;
    const useWeb = confirm("Искать факты в интернете?\nОК — да (точнее, но медленнее)\nОтмена — из знаний модели");
    await loadUniverse(n.trim(), useWeb);
  };
  $("#btn-world-import").onclick = () => { if (!S.chat) { toast("Сначала создай игру", true); return; } $("#world-file").click(); };
  $("#world-file").onchange = (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length || !S.chat) return;
    saveWorldCur();
    let done = 0;
    files.forEach((f, idx) => {
      const r = new FileReader();
      r.onload = () => {
        const base = f.name.replace(/\.[^.]+$/, "").trim().slice(0, 60) || ("импорт " + (idx + 1));
        S.chat.world[base] = String(r.result || "").slice(0, MAX_SECTION);
        S.worldCur = base; done++;
        clearCanonCache();
        persist(); renderWorld();
        if (done === files.length) toast("📥 загружено разделов: " + done + " («" + base + "» показан)");
      };
      r.readAsText(f);
    });
  };
  $("#btn-world-toggle").onclick = () => {
    if (!S.chat || !S.worldCur) return;
    S.chat.worldOff = S.chat.worldOff || [];
    const i = S.chat.worldOff.indexOf(S.worldCur);
    if (i >= 0) S.chat.worldOff.splice(i, 1); else S.chat.worldOff.push(S.worldCur);
    persist(); renderWorld();
    toast(i >= 0 ? "Раздел снова грузится в промпт" : "Раздел выключен — в промпт не идёт");
  };

  $("#btn-persona-save").onclick = () => { savePersona(); toast("Персона сохранена"); };
  $("#btn-state-add").onclick = () => {
    if (!S.chat) return;
    S.chat.state = S.chat.state || {};
    let n = "Поле", i = 1; while (n in S.chat.state) n = "Поле " + (++i);
    S.chat.state[n] = ""; persist(); renderState();
  };
  $("#btn-journal-add").onclick = () => { if (!S.chat) return; const t = prompt("Запись в журнал:"); if (t && t.trim()) addJournalEntry(t.trim()); };
  $("#btn-journal-clear").onclick = () => { if (S.chat && confirm("Очистить журнал?")) { S.chat.journal = []; persist(); renderJournal(); } };
  $("#btn-memory-save").onclick = () => { if (S.chat) { S.chat.memory = $("#mem-text").value; persist(); toast("Хроника сохранена"); } };
  $("#btn-memory-clear").onclick = () => { if (S.chat && confirm("Очистить хронику?")) { S.chat.memory = ""; S.chat.memTick = 0; $("#mem-text").value = ""; persist(); toast("Хроника очищена"); } };

  $("#btn-prompts-save").onclick = () => {
    SET.prompts.mywishes = $("#pr-wishes").value;
    SET.prompts.core = $("#pr-core").value;
    SET.prompts.gm = $("#pr-gm").value;
    SET.prompts.limits = $("#pr-limits").value;
    SET.prompts.style = $("#pr-style").value;
    SET.prompts.phi = $("#pr-phi").value;
    SET.sync_at = Date.now();
    persistSet(); toast("Промпты сохранены"); syncSoon();
  };
  $("#btn-prompts-reset").onclick = () => {
    if (!confirm("Вернуть все промпты к стандартным? Твои правки в этих полях будут потеряны (кроме «Мои пожелания»).")) return;
    SET.prompts = Object.assign({}, DEFAULT_SETTINGS.prompts, { mywishes: SET.prompts.mywishes || "" });
    SET.sync_at = Date.now();
    persistSet(); renderPrompts(); toast("Промпты сброшены к стандартным"); syncSoon();
  };

  $("#btn-save-settings").onclick = () => {
    const k = $("#s-key").value.trim();
    if (k) SET.key = k;
    SET.provider = $("#s-provider").value || "gemini";
    SET.base_url = $("#s-base").value.trim();
    SET.model = $("#s-model").value.trim() || (SET.provider === "openai" ? "deepseek/deepseek-v4.1-flash" : "gemini-3.5-flash-lite");
    SET.reasoning_effort = $("#s-reason").value;
    SET.temperature = parseFloat($("#s-temp").value) || 1.0;
    SET.top_p = $("#s-topp").value.trim() === "" ? null : parseFloat($("#s-topp").value);
    SET.top_k = $("#s-topk").value.trim() === "" ? null : parseInt($("#s-topk").value);
    SET.thinking = $("#s-think").value.trim() === "" ? 0 : parseInt($("#s-think").value);
    SET.keep_recent = parseInt($("#s-keep").value) || 24;
    SET.mem_every = parseInt($("#s-memevery").value);
    if (isNaN(SET.mem_every)) SET.mem_every = 6;
    SET.rag = $("#s-rag").checked;
    SET.rag_chars = parseInt($("#s-ragchars").value) || 7000;
    if ($("#s-connname").value.trim()) saveConn(false);
    const syncT = $("#s-sync-token").value.trim();
    if (syncT) SET.sync_token = syncT;
    const syncR = $("#s-sync-repo").value.trim();
    if (syncR) SET.sync_repo = syncR;
    SET.sync_auto = $("#s-sync-auto").checked;
    SET.sync_at = Date.now();
    persistSet(); renderSettings(); toast("Настройки сохранены"); syncSoon();
  };
  $("#btn-sync-now").onclick = () => syncNow("both");
  $("#btn-sync-pull").onclick = () => syncNow("pull");
  $("#btn-sync-push").onclick = () => syncNow("push");
  $("#btn-check-key").onclick = checkKey;
  $("#s-provider").onchange = () => {
    const p = $("#s-provider").value;
    if (p === "openai" && /generativelanguage/.test($("#s-base").value)) $("#s-base").value = "https://api.proxyapi.ru/v1";
    if (p === "openai" && !$("#s-model").value.trim()) $("#s-model").value = "deepseek/deepseek-v4.1-flash";
    if (p === "gemini" && !/generativelanguage/.test($("#s-base").value)) $("#s-base").value = "https://generativelanguage.googleapis.com";
  };
  $("#s-preset").onchange = () => {
    const p = PRESETS[$("#s-preset").value];
    if (!p) return;
    $("#s-provider").value = p.provider;
    $("#s-base").value = p.base_url;
    $("#s-model").value = p.model;
  };
  // вставил ключ — сами подставляем DeepSeek/ProxyAPI, если поля пустые
  $("#s-key").addEventListener("input", () => {
    if (($("#s-provider").value || "openai") !== "openai") return;
    if (!$("#s-base").value.trim()) { $("#s-base").value = PRESETS.proxyapi.base_url; $("#s-preset").value = "proxyapi"; }
    if (!$("#s-model").value.trim()) $("#s-model").value = PRESETS.proxyapi.model;
  });
  $("#btn-conn-save").onclick = () => { if (saveConn(true)) toast("Подключение сохранено"); };
  $("#btn-conn-del").onclick = () => {
    const name = $("#s-connname").value.trim() || $("#s-conn").value;
    if (!name) { toast("Нет названия", true); return; }
    if (!confirm("Удалить подключение «" + name + "»?")) return;
    SET.conns = (SET.conns || []).filter((c) => c.name !== name);
    if (SET.conn === name) SET.conn = "";
    persistSet(); $("#s-connname").value = ""; renderConns(); toast("Удалено");
  };
  $("#s-conn").onchange = () => {
    const name = $("#s-conn").value;
    if (!name) return;
    const c = (SET.conns || []).find((x) => x.name === name);
    if (!c) return;
    SET.provider = c.provider || "gemini";
    SET.base_url = c.base_url || "";
    SET.model = c.model || "";
    if (c.key) SET.key = c.key;
    SET.conn = name;
    persistSet(); renderSettings();
    $("#s-conn").value = name;
    toast("«" + name + "» активно — ключ подставлен");
  };
  $("#btn-export").onclick = exportAll;
  $("#btn-import").onclick = () => $("#import-file").click();
  $("#import-file").onchange = (e) => { if (e.target.files[0]) importAll(e.target.files[0]); };
  $("#btn-update").onclick = async () => {
    try { const regs = await navigator.serviceWorker.getRegistrations(); for (const r of regs) await r.unregister(); } catch (e) {}
    try { const ks = await caches.keys(); for (const k of ks) await caches.delete(k); } catch (e) {}
    toast("Обновляю…");
    // навигация со сбросом кэша — гарантированно тянем свежие файлы
    const u = new URL(location.href);
    u.searchParams.set("u", Date.now().toString(36));
    location.replace(u.toString());
  };
  $("#btn-wipe").onclick = () => {
    if (!confirm("Стереть ВСЁ: игры, мир, персону, промпты, ключ?")) return;
    localStorage.removeItem(K_DATA); localStorage.removeItem(K_SET);
    try { indexedDB.deleteDatabase("vard"); } catch (e) {}
    location.reload();
  };

  $("#modes-close").onclick = closeModes;
  $("#modes-bg").onclick = closeModes;
  $("#btn-world-library").onclick = openLibrary;
  $("#library-close").onclick = closeLibrary;
  $("#library-bg").onclick = closeLibrary;

  document.body.dataset.mode = "base";
  renderChats();
  const ids = Object.keys(DATA.chats).sort((a, b) => DATA.chats[b].ts - DATA.chats[a].ts);
  if (ids.length) openChat(ids[0]); else { applyMode(); applySkin(); renderModeBtn(); renderMessages(); }

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
  // первичная синхронизация при запуске (если включён авто-синк и есть токен)
  if (SET.sync_auto && syncToken()) setTimeout(() => syncNow("both"), 1200);
}

document.addEventListener("DOMContentLoaded", init);
