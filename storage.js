// ============================================================
//  storage.js : 저장을 담당하는 파일
//  - Firebase 설정이 비어 있으면  → 이 기기(브라우저)에 저장
//  - Firebase 설정이 채워져 있으면 → 온라인에 저장 (기기끼리 동기화)
//  화면이나 디자인만 고칠 때는 건드리지 않아도 돼요.
// ============================================================

const LOCAL_KEY = "petit-wishbook-items";
const FIREBASE_URL = "https://www.gstatic.com/firebasejs/13.5.1/";

// ---------- 이 기기에 저장 ----------
const localStore = {
  read() {
    try { return JSON.parse(localStorage.getItem(LOCAL_KEY)) || []; }
    catch { return []; }
  },
  write(items) {
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify(items)); }
    catch { throw new Error("이 기기의 저장 공간이 부족해요. 이미지를 줄이거나 Firebase를 연결해 주세요."); }
  },
  watch(onChange) {
    this.onChange = onChange;
    onChange(this.read());
    // 다른 탭에서 바꾼 내용도 반영
    window.addEventListener("storage", () => onChange(this.read()));
  },
  async save(item) {
    const others = this.read().filter(x => x.id !== item.id);
    this.write([...others, item]);
    this.onChange(this.read());
  },
  async remove(id) {
    this.write(this.read().filter(x => x.id !== id));
    this.onChange(this.read());
  }
};

// ---------- 온라인(Firebase)에 저장 ----------
// 저장 위치: users / 내 계정 / items / 항목 하나하나
async function connectCloud() {
  const [appLib, authLib, dbLib] = await Promise.all([
    import(FIREBASE_URL + "firebase-app.js"),
    import(FIREBASE_URL + "firebase-auth.js"),
    import(FIREBASE_URL + "firebase-firestore.js")
  ]);
  const app = appLib.initializeApp(FIREBASE_CONFIG);
  const auth = authLib.getAuth(app);
  const db = dbLib.initializeFirestore(app, {
    localCache: dbLib.persistentLocalCache({ tabManager: dbLib.persistentMultipleTabManager() })
  });

  return {
    onUser: callback => authLib.onAuthStateChanged(auth, callback),
    login: () => authLib.signInWithPopup(auth, new authLib.GoogleAuthProvider()),
    logout: () => authLib.signOut(auth),

    // 로그인한 사람의 저장소 만들기
    storeFor(uid) {
      const items = dbLib.collection(db, "users", uid, "items");
      return {
        // 바뀔 때마다 자동으로 onChange가 불려요. 돌려주는 함수는 "그만 보기"
        watch: (onChange, onError) => dbLib.onSnapshot(
          items, snap => onChange(snap.docs.map(d => d.data())), onError),
        save: item => dbLib.setDoc(dbLib.doc(items, item.id), item),
        remove: id => dbLib.deleteDoc(dbLib.doc(items, id))
      };
    }
  };
}
