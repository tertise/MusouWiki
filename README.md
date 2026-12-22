# MUSOU

Next.js 위에서 돌아가는 작은 위키 엔진입니다. 미니멀하고 둥근 디자인, Pretendard ExtraLight 폰트를 기본으로 쓰고, 설정은 `wiki.config.ts` 파일 하나로 끝납니다.

- 서식 편집기: TipTap
- 저장소: Neon(PostgreSQL) 무료 플랜
- 로그인: Google 계정 + 닉네임
- 호스팅: Vercel

## 기능

- 문서 읽기 / 편집 / 이름 변경 (이전 주소는 새 이름으로 자동 이동)
- 수정 이력: 누가, 어느 부분을 바꿨는지 단어 단위로 표시
- 태그와 검색 (제목 · 본문 · 태그)
- 각주와 문서 간 링크
- 라이트 / 다크 테마 (시스템 설정 따라가기 또는 고정)

글을 쓸 때 쓰는 문법은 두 가지입니다.

| 입력 | 결과 |
| --- | --- |
| `[^각주 내용]` | 각주. PC에서는 마우스를 올리면, 모바일에서는 탭하면 내용이 보이고 문서 맨 아래에 모아서 보여줍니다. |
| `[[문서 이름]]` | 위키 내부 링크. 없는 문서는 빨간색으로 표시됩니다. |

문서는 로그인한 사용자만 쓸 수 있고, 읽기는 누구나 가능합니다. 처음 로그인하면 닉네임을 정해야 합니다.

## 배포

포크한 뒤 Vercel에 올리면 됩니다. 데이터베이스 테이블은 첫 요청 때 자동으로 만들어져서 따로 마이그레이션할 필요가 없습니다.

### 1. Neon 데이터베이스

[neon.tech](https://neon.tech)에서 프로젝트를 만들고 Connection string을 복사해 둡니다. 이 값이 `DATABASE_URL`입니다.

### 2. Google OAuth

[Google Cloud Console](https://console.cloud.google.com/apis/credentials)에서 OAuth 클라이언트 ID(웹 애플리케이션)를 만듭니다.

- 승인된 리디렉션 URI: `https://내도메인/api/auth/callback/google`
- 로컬 개발용: `http://localhost:3000/api/auth/callback/google`

발급된 클라이언트 ID와 보안 비밀번호를 각각 `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`에 씁니다.

### 3. Vercel

1. 이 저장소를 포크하고 Vercel에서 **Add New → Project**로 가져옵니다.
2. Environment Variables에 아래 네 개를 넣고 배포합니다.

| 이름 | 값 |
| --- | --- |
| `DATABASE_URL` | Neon 연결 문자열 |
| `AUTH_SECRET` | 아무 긴 무작위 문자열 (`openssl rand -base64 32`) |
| `AUTH_GOOGLE_ID` | Google OAuth 클라이언트 ID |
| `AUTH_GOOGLE_SECRET` | Google OAuth 클라이언트 보안 비밀번호 |

3. 배포된 도메인을 확인한 뒤, 2번의 리디렉션 URI에 그 도메인을 등록합니다.

환경변수를 나중에 추가했다면 Redeploy를 한 번 해야 반영됩니다.

### 로컬에서 실행

```bash
cp .env.example .env.local   # 값을 채웁니다
npm install
npm run dev
```

## 커스터마이징

모든 설정은 [`wiki.config.ts`](./wiki.config.ts)에 있습니다. 코드를 건드릴 필요는 없습니다.

### 이름과 소개

```ts
name: "MUSOU",
tagline: "함께 쓰는, 가벼운 위키",
homeDoc: "대문",   // 첫 화면에 보여줄 문서 제목
```

`homeDoc`과 같은 제목의 문서를 만들면 첫 화면에 그 내용이 나옵니다.

### 폰트

```ts
font: {
  family: "Pretendard Variable",
  cssUrl: "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css",
  weights: { body: 200, heading: 200, ui: 300, strong: 600 },
  size: 17,
},
```

다른 폰트를 쓰려면 `family`와 웹폰트 CSS 주소인 `cssUrl`만 바꿉니다. 굵기는 `weights`에서 용도별로 조절합니다.

### 색상

`theme.light`와 `theme.dark`에 각각 색을 지정합니다. `theme.mode`로 동작 방식을 고릅니다.

- `"auto"`: 방문자의 시스템 설정을 따릅니다.
- `"light"` / `"dark"`: 한쪽으로 고정합니다.

### 모양

```ts
radius: { sm: 12, md: 18, lg: 28, pill: 999 },  // 단위 px
maxWidth: 760,
```

숫자를 키우면 더 둥글어지고, `radius`를 전부 `0`에 가깝게 줄이면 각진 모양이 됩니다.

### 기능 옵션

```ts
features: {
  footnoteList: true,   // 문서 하단 각주 모아보기
  showMeta: true,       // 문서 하단 마지막 수정 정보
  nicknameMin: 2,
  nicknameMax: 16,
},
```

## 구조

```
wiki.config.ts     사이트 설정 (여기만 고치면 됩니다)
auth.ts            Google 로그인
app/               페이지와 서버 액션
components/        에디터, 렌더러, 각주 등
lib/               DB, 문서 변환, 수정 이력 비교
```

## 라이선스

MIT
