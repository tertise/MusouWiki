# MUSOU Wiki

미니멀하고 둥글둥글한 위키 엔진. Next.js 16 · TipTap · Neon(PostgreSQL) · Auth.js(Google) · Vercel.

## 커스터마이징은 `wiki.config.ts` 한 파일
위키 이름·소개·폰트(기본 Pretendard ExtraLight)·색상(라이트/다크)·둥글기·본문 너비·기능 on/off 를 모두 이 파일에서 바꿉니다.

## 글쓰기 문법
- `[^각주 내용]` 입력 → 각주 (PC: 마우스 호버, 모바일: 탭, 문서 하단에 모아보기)
- `[[문서 이름]]` 입력 → 위키 내부 링크 (없는 문서는 빨간색)
- 툴바: 굵게/기울임/제목/목록/인용/코드/링크

## 배포
1. **Neon** 에서 무료 프로젝트 생성 → Connection string 복사 (`DATABASE_URL`). 테이블은 첫 요청 때 자동 생성됩니다.
2. **Google Cloud Console** → OAuth 클라이언트 ID(웹) 생성
   - 승인된 리디렉션 URI: `https://<내 도메인>/api/auth/callback/google` (로컬: `http://localhost:3000/api/auth/callback/google`)
3. **Vercel** 에 이 저장소를 Import → Environment Variables 에 입력
   `DATABASE_URL`, `AUTH_SECRET`(`openssl rand -base64 32`), `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`
4. Deploy. 로그인 후 닉네임을 정하면 문서를 쓸 수 있습니다.

## 로컬 실행
```bash
cp .env.example .env.local   # 값 채우기
npm install
npm run dev
```

## 기능
문서 읽기/편집 · 수정 이력(누가 어느 부분을 바꿨는지 단어 단위 diff) · 이름 변경(이전 주소 자동 이동) · 태그 · 검색(제목/본문/태그) · Google 로그인 + 닉네임
