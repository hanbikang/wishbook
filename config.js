// ============================================================
//  config.js : 내가 가장 자주 고치게 될 설정
// ============================================================

// 1) 처음부터 보이는 분류. 자유롭게 추가하거나 지워도 돼요.
//    (따옴표로 감싸고, 사이에 쉼표를 넣어 주세요)
const KINDS = ["음식", "화장품", "의약품", "패션", "잡화"];
const PLACES = ["드럭스토어", "돈키호테", "편의점", "온라인"];

// 2) 새로 담을 때 기본으로 선택되는 돈 단위: "KRW"(원) 또는 "JPY"(엔)
const DEFAULT_CURRENCY = "KRW";

// 3) Firebase 설정 (컴퓨터와 폰 동기화용)
//    비어 있으면 이 기기에만 저장돼요.
//    Firebase 화면에 나온 값을 아래 따옴표 안에 옮겨 적으세요.
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCiC_S4WuxgOKeajgFIkk7UIMyrvKp_Qcs",
  authDomain: "wishbook-fc3a3.firebaseapp.com",
  projectId: "wishbook-fc3a3",
  storageBucket: "wishbook-fc3a3.firebasestorage.app",
  messagingSenderId: "990687608498",
  appId: "1:990687608498:web:78a55fd541c2aa87bf13ab",
};
