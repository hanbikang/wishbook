# 쁘띠 위시북

## 파일 설명
| 파일 | 하는 일 | 언제 고치나요 |
|---|---|---|
| index.html | 화면에 무엇이 있는지 (제목, 버튼, 입력 칸) | 글자나 칸을 바꿀 때 |
| style.css | 색, 크기, 모양 | 디자인을 바꿀 때 (맨 위 :root 색부터) |
| config.js | 분류 목록, 기본 돈 단위, Firebase 값 | 가장 자주 |
| app.js | 눌렀을 때의 동작 | 기능을 바꿀 때 |
| storage.js | 저장과 동기화 | 거의 안 고쳐요 |
| images, fonts | 그림과 글씨체 | 그림을 바꿀 때 |
| manifest.webmanifest | 폰 홈 화면에 추가할 때의 이름과 아이콘 | 앱 이름을 바꿀 때 |
| firestore.rules | Firebase 화면에 붙여넣을 보안 규칙 | 안 고쳐요 |

## 1. 컴퓨터에서 열고 고치기
1. 압축을 풀고 VS Code에서 [파일 > 폴더 열기]로 wishbook 폴더를 엽니다.
2. index.html을 더블클릭하면 브라우저에서 열립니다.
3. 코드를 고치고 Ctrl+S(맥은 Cmd+S)로 저장한 뒤 브라우저를 새로고침합니다.

## 2. Firebase 만들기 (동기화)
1. https://console.firebase.google.com 에서 새 프로젝트를 만듭니다. Google Analytics는 꺼도 됩니다.
2. Authentication > 시작하기 > 로그인 방법에서 Google을 켜고 저장합니다.
3. Firestore > 데이터베이스 만들기. Standard 버전, 위치는 서울(asia-northeast3), 프로덕션 모드를 고릅니다.
4. Firestore의 규칙 탭 내용을 모두 지우고 firestore.rules 내용을 붙여넣은 뒤 게시합니다.
5. 프로젝트 첫 화면에서 웹 아이콘(</>)을 눌러 앱을 등록하면 firebaseConfig가 나옵니다.
6. 그 값들을 config.js의 FIREBASE_CONFIG 따옴표 안에 옮겨 적습니다.

이 값들은 웹사이트에 공개되는 것이 정상입니다. 리스트는 4번의 규칙이 지켜 주니 4번을 꼭 하세요.

## 3. 인터넷에 올리기 (GitHub Pages)
1. https://github.com 에 가입하고 New repository를 누릅니다. 이름은 wishbook, Public으로 만듭니다.
2. uploading an existing file을 누르고 wishbook 폴더 "안의" 파일과 폴더를 모두 끌어다 놓은 뒤 Commit changes를 누릅니다.
3. Settings > Pages에서 Branch를 main, / (root)로 고르고 Save를 누릅니다.
4. 최대 10분쯤 뒤 https://내아이디.github.io/wishbook/ 주소가 열립니다.
5. Firebase의 Authentication > 설정 > 승인된 도메인에 내아이디.github.io 를 추가합니다.

## 4. 폰에 추가하기
- 아이폰: Safari로 주소를 열고 공유 > 홈 화면에 추가
- 안드로이드: Chrome으로 주소를 열고 ⋮ > 홈 화면에 추가

## 5. 나중에 고친 코드 올리기
GitHub 저장소에서 Add file > Upload files로 고친 파일을 다시 올리면 덮어써집니다.

글씨체: Galmuri (SIL Open Font License, fonts/LICENSE-galmuri.md)
