// ============================================================
//  app.js : 화면에 보여 주고, 누르면 움직이게 하는 파일
//  순서: 1.상태  2.목록 그리기  3.추가/수정 창  4.이미지  5.시작
// ============================================================

const $ = id => document.getElementById(id);

// 태그를 쉽게 만드는 도우미: make("p", "클래스", "글자")
function make(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

// ---------- 1. 상태 (지금 화면이 기억하고 있는 것) ----------
let store = null;                       // 어디에 저장할지 (storage.js)
let items = [];                         // 위시 전체
const filter = { kind: "", place: "" }; // 고른 분류 ("" = 전체)

/* 위시 하나의 모양
   { id, name, desc, image, price, currency, kind, places, bought, createdAt }
   places는 여러 개라서 목록이에요. 예: ["돈키호테", "편의점"] */

// 위시의 분류를 목록으로 꺼내기 (종류는 1개, 사는 곳은 여러 개)
// 예전에 담은 위시는 place에 한 곳만 적혀 있어서 그것도 읽어 줘요.
function valuesOf(item, key) {
  if (key === "place" && item.places) return item.places;
  return item[key] ? [item[key]] : [];
}

const money = (n, currency) =>
  (currency === "JPY" ? "¥" : "₩") + Number(n).toLocaleString("ko-KR");

// config.js의 분류 + 내가 직접 추가해서 쓰고 있는 분류
function options(key) {
  const base = key === "kind" ? KINDS : PLACES;
  return [...new Set([...base, ...items.flatMap(x => valuesOf(x, key))])];
}

// ---------- 2. 목록 그리기 ----------
function render() {
  // 고른 분류가 더 이상 없으면 전체로 되돌리기
  for (const key of ["kind", "place"])
    if (filter[key] && !options(key).includes(filter[key])) filter[key] = "";

  drawFilter($("filterKind"), "kind");
  drawFilter($("filterPlace"), "place");

  const shown = items
    .filter(x => (!filter.kind || x.kind === filter.kind) && (!filter.place || valuesOf(x, "place").includes(filter.place)))
    // 아직 안 산 것 먼저, 그 안에서는 최근에 담은 것 먼저
    .sort((a, b) => a.bought - b.bought || b.createdAt - a.createdAt);

  $("grid").replaceChildren(...shown.map(drawCard));
  drawStatus(shown);

  $("empty").hidden = shown.length > 0;
  $("emptyText").textContent = items.length
    ? "이 분류에는 아직 없어요."
    : "아직 비어 있어요. 아래 버튼을 눌러 첫 위시를 담아 보세요.";
}

function drawFilter(box, key) {
  const scroll = box.scrollLeft;
  const focused = box.contains(document.activeElement);
  box.replaceChildren(...["", ...options(key)].map(name => {
    const chip = make("button", "chip chip-" + key, name || "전체");
    chip.type = "button";
    chip.setAttribute("aria-pressed", filter[key] === name);
    chip.onclick = () => { filter[key] = name; render(); };
    return chip;
  }));
  box.scrollLeft = scroll;
  if (focused) box.querySelector('[aria-pressed="true"]').focus();
}

function drawCard(item) {
  const card = make("li", "card" + (item.bought ? " bought" : ""));

  // 카드를 누르면 수정 창 열기
  const open = make("button", "card-open");
  open.type = "button";
  open.onclick = () => openEditor(item);

  const stamp = make("span", "stamp");
  const img = make("img", item.image ? "" : "no-photo");
  img.src = item.image || "images/gift.svg";
  img.alt = "";
  stamp.append(img);
  if (item.bought) stamp.append(make("span", "sold", "샀어요!"));
  open.append(stamp, make("span", "name", item.name));
  if (item.desc) open.append(make("span", "desc", item.desc));

  const tags = make("span", "tags");
  if (item.kind) tags.append(make("span", "tag tag-kind", item.kind));
  for (const place of valuesOf(item, "place")) tags.append(make("span", "tag tag-place", place));
  if (tags.children.length) open.append(tags);

  // 가격 칸 + 샀어요 하트
  const bottom = make("div", "card-bottom");
  bottom.append(make("span", "price", item.price == null ? "가격 미정" : money(item.price, item.currency)));
  const check = make("button", "check");
  check.type = "button";
  check.dataset.id = item.id;
  check.setAttribute("aria-pressed", item.bought);
  check.setAttribute("aria-label", item.name + " 샀어요");
  check.title = item.bought ? "안 산 것으로 되돌리기" : "샀어요";
  const heart = make("img");
  heart.src = item.bought ? "images/heart.svg" : "images/heart-empty.svg";
  heart.alt = "";
  check.append(heart);
  check.onclick = () => {
    save({ ...item, bought: !item.bought });
  };
  bottom.append(check);

  card.append(open, bottom);
  return card;
}

function drawStatus(shown) {
  const done = shown.filter(x => x.bought).length;
  const left = shown.length - done;

  // 하트 10칸짜리 게이지
  const full = shown.length ? Math.floor(done / shown.length * 10) : 0;
  $("hearts").replaceChildren(...Array.from({ length: 10 }, (_, i) => {
    const h = make("img");
    h.src = i < full ? "images/heart.svg" : "images/heart-empty.svg";
    h.alt = "";
    return h;
  }));
  $("hearts").setAttribute("aria-label", `${shown.length}개 중 ${done}개 샀어요`);

  // 아직 안 산 것의 합계 (원과 엔은 따로)
  const sums = ["KRW", "JPY"].map(c => [c, shown
    .filter(x => !x.bought && x.currency === c && x.price != null)
    .reduce((sum, x) => sum + x.price, 0)]).filter(([, sum]) => sum > 0);
  $("total").textContent = "남은 금액 " + (sums.map(([c, s]) => money(s, c)).join(" + ") || "0");

  $("bubble").textContent =
    !items.length ? "갖고 싶은 게 있어요?" :
    left ? `아직 ${left}개 남았어요!` :
    done ? "전부 샀어요! 대단해요!" : "다른 분류도 볼까요?";
}

// 저장 (실패하면 말풍선으로 알려 주기)
async function save(item) {
  try { await store.save(item); return true; }
  catch (e) { $("bubble").textContent = saveErrorText(e); return false; }
}
function saveErrorText(e) {
  if (e.code === "permission-denied") return "저장 권한이 없어요. Firestore 규칙을 확인해 주세요.";
  return e.code ? "저장하지 못했어요. (" + e.code + ")" : e.message;
}

// ---------- 3. 추가 / 수정 창 ----------
let editing = null;   // 수정 중인 위시 (새로 담을 때는 null)
let draft = {};       // 창 안에서 고른 분류와 이미지

function openEditor(item) {
  editing = item || null;
  draft = {
    // 고른 분류는 둘 다 목록으로 기억해요
    kind:  item ? valuesOf(item, "kind")  : [filter.kind].filter(Boolean),
    place: item ? valuesOf(item, "place") : [filter.place].filter(Boolean),
    image: item ? item.image : ""
  };
  $("editorTitle").textContent = item ? "위시 수정" : "위시 담기";
  $("fName").value = item ? item.name : "";
  $("fDesc").value = item ? item.desc : "";
  $("fPrice").value = item && item.price != null ? item.price.toLocaleString("ko-KR") : "";
  const currency = item ? item.currency : DEFAULT_CURRENCY;
  document.querySelector(`[name=currency][value=${currency}]`).checked = true;
  $("deleteBtn").hidden = !item;
  $("formError").textContent = "";
  drawPicker($("pickKind"), "kind");
  drawPicker($("pickPlace"), "place");
  drawPhoto();
  $("editor").showModal();
  $("editor").scrollTop = 0;
}

// 분류 고르기 + 직접 추가 (종류는 하나만, 사는 곳은 여러 개)
function drawPicker(box, key) {
  const names = [...new Set([...options(key), ...draft[key]])];
  const chips = names.map(name => {
    const chip = make("button", "chip chip-" + key, name);
    chip.type = "button";
    chip.setAttribute("aria-pressed", draft[key].includes(name));
    chip.onclick = () => {
      if (draft[key].includes(name)) draft[key] = draft[key].filter(x => x !== name);  // 다시 누르면 해제
      else draft[key] = key === "place" ? [...draft[key], name] : [name];
      box.querySelectorAll("button.chip").forEach(c =>
        c.setAttribute("aria-pressed", draft[key].includes(c.textContent)));
    };
    return chip;
  });
  const input = make("input", "new-chip");
  input.placeholder = "+ 직접 추가";
  input.maxLength = 12;
  input.setAttribute("aria-label", (key === "kind" ? "종류" : "사는 곳") + " 직접 추가");
  const add = () => {
    const name = input.value.trim();
    if (!name) return;
    draft[key] = key === "place" ? [...new Set([...draft[key], name])] : [name];
    drawPicker(box, key);
  };
  input.onchange = add;
  input.onkeydown = e => {
    if (e.key === "Enter") { e.preventDefault(); if (!e.isComposing) add(); }
  };
  box.replaceChildren(...chips, input);
}

$("form").onsubmit = async e => {
  e.preventDefault();
  const name = $("fName").value.trim();
  const priceText = $("fPrice").value.replace(/[,\s]/g, "");
  if (!name) { $("formError").textContent = "이름을 적어 주세요."; $("fName").focus(); return; }
  if (!/^\d{0,12}$/.test(priceText)) {
    $("formError").textContent = "가격은 숫자만 적어 주세요."; $("fPrice").focus(); return;
  }
  const item = {
    id: editing ? editing.id : Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    name,
    desc: $("fDesc").value.trim(),
    image: draft.image,
    price: priceText ? Number(priceText) : null,
    currency: document.querySelector("[name=currency]:checked").value,
    kind: draft.kind[0] || "",
    places: draft.place,
    bought: editing ? editing.bought : false,
    createdAt: editing ? editing.createdAt : Date.now()
  };
  try {
    const saving = store.save(item);
    // 인터넷이 끊겨 있으면 온라인 저장이 끝나지 않으므로 오래 기다리지 않아요.
    // (연결되면 자동으로 올라가요)
    saving.catch(err => { $("bubble").textContent = saveErrorText(err); });
    await Promise.race([saving, new Promise(done => setTimeout(done, 1500))]);
    $("editor").close();
  } catch (err) { $("formError").textContent = saveErrorText(err); }
};

$("deleteBtn").onclick = async () => {
  const target = editing;
  if (!await ask(`'${target.name}'을(를) 삭제할까요? 되돌릴 수 없어요.`)) return;
  $("editor").close();
  store.remove(target.id).catch(e => { $("bubble").textContent = saveErrorText(e); });
};
$("cancelBtn").onclick = () => $("editor").close();
$("addBtn").onclick = () => openEditor();

// "정말 할까요?" 창. 네 = true, 아니요 = false
function ask(text) {
  return new Promise(resolve => {
    const box = $("confirmBox");
    let answer = false;
    $("confirmText").textContent = text;
    $("confirmYes").onclick = () => { answer = true; box.close(); };
    $("confirmNo").onclick = () => box.close();
    box.onclose = () => resolve(answer);
    box.showModal();
  });
}

// ---------- 4. 이미지 ----------
function drawPhoto() {
  $("photoPreview").src = draft.image || "images/gift.svg";
  $("photoPreview").className = draft.image ? "" : "no-photo";
  $("photoText").textContent = draft.image ? "이미지 바꾸기" : "이미지 고르기";
  $("photoClear").hidden = !draft.image;
}

// 큰 사진을 작게 줄여서 글자(데이터)로 바꾸기 → 저장 공간 절약
async function shrink(file, max = 600) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const ratio = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * ratio));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * ratio));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.8);
  } finally { URL.revokeObjectURL(url); }
}

async function usePhoto(file) {
  if (!file) return;
  const forDraft = draft;
  try {
    const image = await shrink(file);
    if (forDraft !== draft) return;   // 그 사이 다른 위시를 열었으면 무시
    draft.image = image;
    $("formError").textContent = "";
    drawPhoto();
  } catch {
    $("formError").textContent = "이 이미지는 열 수 없어요. JPG나 PNG로 골라 주세요.";
  }
}
$("photoInput").onchange = e => { usePhoto(e.target.files[0]); e.target.value = ""; };
$("photoClear").onclick = () => { draft.image = ""; drawPhoto(); };
// 컴퓨터: 복사한 이미지를 창에서 Ctrl+V로 붙여넣기
$("editor").addEventListener("paste", e => {
  const file = [...e.clipboardData.files].find(f => f.type.startsWith("image/"));
  if (file) { e.preventDefault(); usePhoto(file); }
});

// ---------- 5. 시작 ----------
function showList(show) {
  $("listView").hidden = !show;
  $("addBtn").hidden = !show;
  $("loginView").hidden = show;
}

function startLocal(message) {
  store = localStore;
  showList(true);
  $("saveMode").textContent = message;
  store.watch(list => { items = list; render(); });
}

async function startCloud() {
  $("bubble").textContent = "불러오는 중이에요…";
  const cloud = await connectCloud();
  let stopWatching = () => {};

  $("loginBtn").onclick = async () => {
    $("loginError").textContent = "";
    try { await cloud.login(); }
    catch (e) { $("loginError").textContent = loginErrorText(e.code); }
  };
  $("logoutBtn").onclick = () => cloud.logout();

  cloud.onUser(user => {
    stopWatching();
    stopWatching = () => {};
    items = [];
    if ($("editor").open) $("editor").close();
    $("logoutBtn").hidden = !user;
    showList(!!user);
    if (!user) {
      $("bubble").textContent = "어서 오세요!";
      $("saveMode").textContent = "";
      return;
    }
    $("saveMode").textContent = user.email + " 계정에 저장 중";
    const mine = store = cloud.storeFor(user.uid);
    render();
    stopWatching = mine.watch(
      list => { items = list; render(); },
      e => { $("bubble").textContent = e.code === "permission-denied"
        ? "리스트를 볼 권한이 없어요. Firestore 규칙을 확인해 주세요."
        : "리스트를 불러오지 못했어요. (" + e.code + ")"; });
    moveLocalItems(mine);
  });
}

// Firebase 연결 전에 이 기기에 담아 둔 것이 있으면 옮기기
async function moveLocalItems(target) {
  const old = localStore.read();
  if (!old.length) return;
  if (!await ask(`이 기기에 담아 둔 ${old.length}개를 내 계정으로 옮길까요?`)) return;
  if (store !== target) return;
  try {
    await Promise.all(old.map(item => target.save(item)));
    localStorage.removeItem(LOCAL_KEY);
  } catch (e) { $("bubble").textContent = saveErrorText(e); }
}

function loginErrorText(code) {
  return {
    "auth/popup-closed-by-user": "로그인 창이 닫혔어요. 다시 눌러 주세요.",
    "auth/cancelled-popup-request": "",
    "auth/popup-blocked": "브라우저가 로그인 창을 막았어요. 팝업을 허용해 주세요.",
    "auth/unauthorized-domain": "Firebase의 '승인된 도메인'에 이 사이트 주소를 추가해 주세요.",
    "auth/operation-not-allowed": "Firebase에서 Google 로그인을 켜 주세요.",
    "auth/configuration-not-found": "Firebase에서 Authentication을 시작하고 Google 로그인을 켜 주세요."
  }[code] ?? `로그인하지 못했어요. (${code})`;
}

if (!FIREBASE_CONFIG.apiKey) {
  startLocal("이 기기에만 저장 중");
} else if (location.protocol === "file:") {
  // 파일을 더블클릭해서 열면 구글 로그인이 작동하지 않아요
  startLocal("미리보기: 이 기기에만 저장 중 (로그인은 인터넷 주소에서 돼요)");
} else {
  startCloud().catch(() => {
    $("bubble").textContent = "Firebase에 연결하지 못했어요. 인터넷과 config.js를 확인해 주세요.";
  });
}
