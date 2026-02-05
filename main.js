// ==============================
// Firebase 読み込み & 初期化
// ==============================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js";

// Firebase 設定
const firebaseConfig = {
  apiKey: "",
  authDomain: "boat-memo-app.firebaseapp.com",
  projectId: "boat-memo-app",
  storageBucket: "boat-memo-app.firebasestorage.app",
  messagingSenderId: "107774366852",
  appId: "1:107774366852:web:a3fa14cb69a5455bbc5ed1"
};

// Firebase 初期化
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// 仮ユーザーID（あとで認証の uid に差し替え予定）
const USER_ID = "demo-user";

// Firestore から取ってきた船宿データを保持
let ships = [];
let editingId = null;

// ==============================
// エリアプルダウン（HTMLの<option>をそのまま使う版）
// ※いま「AREA_TO_COORD」を消すので、候補はHTMLに書く or 別途DB管理
// ==============================
function initAreaSelect() {
  const select = document.getElementById("area");
  if (!select) return;

  // 何もしない（HTMLに書いた<option>を利用）
  // 将来的にエリアマスタを持つなら、ここで生成に戻せばOK
}

// ==============================
// URLクエリ取得（add.html?id=... 用）
// ==============================
function getQueryParam(key) {
  const params = new URLSearchParams(location.search);
  return params.get(key);
}

// ==============================
// 編集ページ：Firestoreから1件読み込んでフォームへ反映
// ==============================
async function loadShipToFormById(id) {
  const form = document.getElementById("ship-form");
  if (!form) return;

  try {
    const boatDocRef = doc(db, "users", USER_ID, "boats", id);
    const snap = await getDoc(boatDocRef);

    if (!snap.exists()) {
      alert("編集対象のデータが見つかりませんでした。");
      return;
    }

    const ship = snap.data();

    document.getElementById("name").value = ship.name || "";
    document.getElementById("area").value = ship.area || "";
    document.getElementById("access").value = ship.access || "";
    document.getElementById("target").value = ship.target || "";
    document.getElementById("season").value = ship.season || "";
    document.getElementById("url").value = ship.url || "";
    document.getElementById("memo").value = ship.memo || "";

    editingId = id;

    const submitBtn = document.querySelector(".form-actions button");
    if (submitBtn) submitBtn.textContent = "更新";
  } catch (e) {
    console.error("編集データの読み込みに失敗しました", e);
    alert("編集データの読み込みに失敗しました。Consoleを確認してください。");
  }
}

// ==============================
// 画面に状態を出す（診断用）
// ==============================
function setListStatus(message) {
  const listEl = document.getElementById("ship-list");
  if (listEl) listEl.textContent = message;
}

// ==============================
// Firestore から一覧を読み込む（orderBy失敗時フォールバック）
// ==============================
async function loadShipsFromFirestore() {
  setListStatus("読み込み中...");

  const boatsRef = collection(db, "users", USER_ID, "boats");

  try {
    const q = query(boatsRef, orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);

    ships = [];
    snapshot.forEach((docSnap) => {
      ships.push({ id: docSnap.id, ...docSnap.data() });
    });

    renderList();
    return;
  } catch (e) {
    console.warn("orderByで失敗。orderBy無しで再取得します。", e);
  }

  try {
    const snapshot2 = await getDocs(boatsRef);

    ships = [];
    snapshot2.forEach((docSnap) => {
      ships.push({ id: docSnap.id, ...docSnap.data() });
    });

    renderList();
  } catch (e2) {
    console.error("Firestore からの読み込みに失敗しました", e2);
    setListStatus("データの読み込みに失敗しました（Consoleを確認）");
  }
}

// ==============================
// 一覧を描画
// - 詳細は「押したカードだけ」開閉
// - 天気UI/天気APIは完全削除
// ==============================
function renderList() {
  const listEl = document.getElementById("ship-list");
  if (!listEl) return;

  listEl.innerHTML = "";

  if (!ships || ships.length === 0) {
    listEl.textContent = "登録されている船宿はまだありません。";
    return;
  }

  ships.forEach((ship) => {
    const card = document.createElement("article");
    card.className = "ship-card";

    // --- ヘッダー（船宿名 + 口コミを見る） ---
    const headerRow = document.createElement("div");
    headerRow.className = "ship-card-header";

    const nameEl = document.createElement("h3");
    nameEl.className = "ship-card-name";
    nameEl.textContent = ship.name || "(船宿名なし)";

    const shipNameParam = encodeURIComponent((ship.name || "").trim());

    const reviewBtn = document.createElement("a");
    reviewBtn.className = "ship-card-review-btn";
    reviewBtn.href = `read.php?ship_name=${shipNameParam}`;
    reviewBtn.textContent = "口コミ閲覧";

    headerRow.appendChild(nameEl);
    headerRow.appendChild(reviewBtn);

    const writeBtn = document.createElement("a");
writeBtn.className = "ship-card-review-btn ship-card-review-btn--ghost";
writeBtn.href = `post.php?ship_name=${shipNameParam}`;
writeBtn.textContent = "口コミ投稿";

headerRow.appendChild(writeBtn);

    // --- メタ情報 ---
    const metaEl = document.createElement("p");
    metaEl.className = "ship-card-meta";
    metaEl.textContent = `エリア：${ship.area || "-"} / 魚種：${ship.target || "-"}`;

    // --- 詳細ボタン ---
    const toggleBtn = document.createElement("button");
    toggleBtn.className = "ship-card-toggle";
    toggleBtn.type = "button";
    toggleBtn.textContent = "▼ 詳細";

    // --- 詳細エリア ---
    const detailEl = document.createElement("div");
    detailEl.className = "ship-card-detail";
    detailEl.style.display = "none";

    detailEl.innerHTML = `
      アクセス：${ship.access || "-"}<br>
      シーズン：${ship.season || "-"}<br>
      URL：${
        ship.url
          ? `<a href="${ship.url}" target="_blank" rel="noopener noreferrer">${ship.url}</a>`
          : "-"
      }<br>
      メモ：${ship.memo || "-"}<br>
    
    `;

    // --- 詳細の開閉（押したカードだけ） ---
    toggleBtn.addEventListener("click", () => {
      const isHidden = detailEl.style.display === "none";
      detailEl.style.display = isHidden ? "block" : "none";
      toggleBtn.textContent = isHidden ? "▲ 閉じる" : "▼ 詳細";
    });

    // --- カード構築 ---
    card.appendChild(headerRow);
    card.appendChild(metaEl);
    card.appendChild(toggleBtn);
    card.appendChild(detailEl);

    listEl.appendChild(card);
  });
}

// ==============================
// フォーム送信（新規追加 or 編集）
// ==============================
async function handleSubmit(event) {
  event.preventDefault();

  const nameEl = document.getElementById("name");
  const areaEl = document.getElementById("area");
  const accessEl = document.getElementById("access");
  const targetEl = document.getElementById("target");
  const seasonEl = document.getElementById("season");
  const urlEl = document.getElementById("url");
  const memoEl = document.getElementById("memo");

  const name = (nameEl?.value ?? "").trim();
  const area = (areaEl?.value ?? "").trim();
  const access = (accessEl?.value ?? "").trim();
  const target = (targetEl?.value ?? "").trim();
  const season = (seasonEl?.value ?? "").trim();
  const url = (urlEl?.value ?? "").trim();
  const memo = (memoEl?.value ?? "").trim();

  if (!name || !area || !target) {
    alert("船宿名・エリア・魚種は必須です。");
    return;
  }

  try {
    if (editingId === null) {
      const boatsRef = collection(db, "users", USER_ID, "boats");
      await addDoc(boatsRef, {
        name,
        area,
        access,
        target,
        season,
        url,
        memo,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      alert("船宿を登録しました！");
    } else {
      const boatDocRef = doc(db, "users", USER_ID, "boats", editingId);
      await updateDoc(boatDocRef, {
        name,
        area,
        access,
        target,
        season,
        url,
        memo,
        updatedAt: serverTimestamp()
      });
      alert("船宿を更新しました！");
      editingId = null;

      const submitBtn = document.querySelector(".form-actions button");
      if (submitBtn) submitBtn.textContent = "保存";
    }

    resetForm();
    initAreaSelect();

    // 登録/編集ページ（一覧がない）なら一覧へ戻す
    if (!document.getElementById("ship-list")) {
      location.href = "index.php";
      return;
    }

    await loadShipsFromFirestore();
  } catch (e) {
    console.error("保存時にエラーが発生しました", e);
    alert("保存に失敗しました。時間をおいてもう一度お試しください。");
  }
}

// ==============================
// フォームを初期状態に戻す
// ==============================
function resetForm() {
  const form = document.getElementById("ship-form");
  if (form) form.reset();
}

// ==============================
// 削除
// ==============================
async function deleteShip(id) {
  const ok = confirm("この船宿を削除しますか？");
  if (!ok) return;

  try {
    const boatDocRef = doc(db, "users", USER_ID, "boats", id);
    await deleteDoc(boatDocRef);

    if (document.getElementById("ship-list")) {
      await loadShipsFromFirestore();
    }
  } catch (e) {
    console.error("削除時にエラーが発生しました", e);
    alert("削除に失敗しました。");
  }
}

// ==============================
// 初期化
// ==============================
function init() {
  const form = document.getElementById("ship-form");
  const listEl = document.getElementById("ship-list");

  if (form) {
    initAreaSelect();
    form.addEventListener("submit", handleSubmit);

    const id = getQueryParam("id");
    if (id) loadShipToFormById(id);
  }

  if (listEl) {
    listEl.textContent = "読み込み中...";
    loadShipsFromFirestore();
  }
}

document.addEventListener("DOMContentLoaded", init);