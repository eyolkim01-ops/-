============================================================
 김창익의 머니토크 — 유튜브 LIVE & 녹화 스튜디오 설치 가이드
============================================================

이 패키지는 웹 스튜디오(public/index.html)와 유튜브 RTMP 중계 서버(server.js + Dockerfile)가
하나로 통합되어 있어, 배포 후 주소 하나로 생방송과 녹화를 바로 실행할 수 있습니다.

[방법 A] 클라우드 배포 (Render.com 기준 — PC 켜둘 필요 없음, 추천)
1. GitHub에 새 저장소를 만들고 이 폴더 안의 파일(package.json, server.js, Dockerfile, render.yaml, public/)을 올립니다.
2. https://render.com 로그인 → New → Web Service → 방금 올린 GitHub 저장소 선택.
3. Runtime이 'Docker'로 자동 인식됩니다. Instance Type은 Starter(월 $7, 안정적 실시간 인코딩용) 이상을 선택하고 Deploy 클릭.
4. 배포 완료 후 발급된 https://OOOO.onrender.com 주소로 접속합니다.
5. YouTube Studio(studio.youtube.com) → 우측 상단 [만들기] → [실시간 스트리밍 시작] → '스트림 키' 복사.
6. 스튜디오 화면에 스트림 키를 붙여넣고 [🔴 유튜브 생방송 시작] 클릭!

[방법 B] 내 PC에서 바로 실행 (서버비 0원)
1. PC에 Node.js(https://nodejs.org)와 FFmpeg(https://ffmpeg.org)를 설치합니다.
2. 이 폴더에서 터미널을 열고 아래 명령어를 순서대로 입력합니다.
   npm install
   npm start
3. 크롬에서 http://localhost:3000 으로 접속해 스트림 키를 넣고 바로 유튜브 생방송을 송출합니다.

[팁]
- 로컬 녹화만 필요할 때는 서버 없이 public/index.html 파일만 크롬으로 열어도 바로 녹화·저장이 가능합니다.
- 방송 중 자료 이미지(PPT 슬라이드, 3단 웹툰 등)를 여러 장 올리면 키보드 좌/우 화살표(←/→)로 매끄럽게 넘길 수 있습니다.
