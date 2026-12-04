# 💡 webapp-starter — 아이디어 보드

AI 스터디 강의용 **"아이디어 → 웹앱"** 시작 템플릿입니다.
누구나 아이디어(제목·내용·이미지 1장)를 올리고 목록으로 보는 작은 웹앱이 이미 동작하도록 만들어져 있어요.
이걸 복사해서 **내 아이디어에 맞게 고쳐 나가는 것**이 목표입니다.

- **Next.js** (App Router, TypeScript) + **Tailwind CSS** — 화면과 서버
- **MongoDB Atlas** (mongoose) — 글 저장
- **Cloudflare R2** (@aws-sdk/client-s3) — 이미지 저장
- **Vercel** — 인터넷에 배포

## 한 장 그림

```
  ┌───────────┐        ┌──────────────────────────┐
  │  브라우저   │ ─────▶ │   Vercel (Next.js 앱)     │
  │ (PC/폰)    │ ◀───── │  화면 + 서버 코드 실행     │
  └───────────┘        └───────┬──────────┬───────┘
                               │          │
                     글(제목·내용)│          │이미지 파일
                               ▼          ▼
                 ┌────────────────┐  ┌──────────────────┐
                 │ MongoDB Atlas   │  │ Cloudflare R2     │
                 │ (데이터베이스)    │  │ (파일 저장소)       │
                 │ lib/db.ts       │  │ lib/r2.ts         │
                 │ models/Idea.ts  │  │                   │
                 └────────────────┘  └──────────────────┘
```

## 파일 구조 (어디를 보면 되나요?)

```
app/
  layout.tsx          모든 페이지 공통 틀 (상단 메뉴)
  page.tsx            홈: 아이디어 목록
  actions.ts          아이디어 저장(서버 동작)
  new/                새 아이디어 올리기 화면 + 폼
  setup/page.tsx      ✅ 셋팅 확인 화면 (/setup)
  admin/              관리자 화면, 로그인, 숨기기·삭제
  api/image/[...key]  R2 이미지를 브라우저에 전달
lib/
  env.ts              환경변수 읽기 (모든 설정은 여기서)
  db.ts               MongoDB 연결 ← DB 붙이는 곳
  r2.ts               R2 업로드/삭제 ← 파일 저장소 붙이는 곳
  auth.ts             관리자 로그인 쿠키 확인
models/
  Idea.ts             아이디어 데이터 모양 ← 내 서비스로 바꿀 때 제일 먼저
.env.example          필요한 환경변수 목록과 설명
```

## 📚 자세한 설정법 · AI에게 맡기기

단계별 설정법(가입, Atlas·R2 연결, 환경변수, admin, 아이디어 옮기기)은 지식 볼트에 정리돼 있어요:
<https://github.com/2xteam/knowledge-vault> → `00_초입/아이디어를 웹앱으로.md`

AI(클로드 등)에게 이렇게 맡기면 됩니다:

> https://github.com/2xteam/knowledge-vault 를 받아서 `AGENTS.md`를 먼저 읽고, `00_초입/아이디어를 웹앱으로.md`의 순서대로 내 웹앱 셋팅을 도와줘. 내가 직접 눌러야 하는 단계는 멈추고 알려줘.

---

## 가입·셋팅 순서

> 순서대로 하세요. 각 단계가 끝날 때마다 내 사이트의 `/setup` 페이지에서 초록불이 켜지는지 확인할 수 있어요.

### 1단계. GitHub 가입 + 이 템플릿 복사

1. <https://github.com> → **Sign up** 으로 가입
2. 이 저장소 페이지 오른쪽 위 초록색 **Use this template** → **Create a new repository**
3. Repository name 에 원하는 이름(예: `my-idea-app`) → **Create repository**
   (Public / Private 아무거나 괜찮아요.)

### 2단계. GitHub 계정으로 Vercel 가입 + 배포

1. <https://vercel.com/signup> → **Continue with GitHub** 로 가입 (플랜은 **Hobby** 선택)
2. 대시보드에서 **Add New… → Project**
3. 방금 만든 저장소 옆 **Import** → 설정은 그대로 두고 **Deploy**
4. 배포가 끝나면 나오는 주소(예: `https://my-idea-app.vercel.app`)를 열어 보세요.
   "셋팅이 아직 안 됐어요" 화면이 나오면 정상입니다. `/setup` 을 열면 빨간불 3개가 보여요.

### 3단계. Vercel 마켓플레이스에서 MongoDB Atlas 추가

1. Vercel 프로젝트 화면 위쪽 메뉴 **Storage** (또는 대시보드의 **Marketplace**) 클릭
2. **MongoDB Atlas** 선택 → **Install / Create**
3. 플랜은 무료(**Free / M0**), 지역(Region)은 **서울(ap-northeast-2)** 선택 → 계속 진행해서 클러스터 만들기
   (이 템플릿의 `vercel.json`이 서버 함수를 서울(`icn1`)에서 돌게 해 둬서, DB도 서울에 두면 빨라요)
4. 만든 데이터베이스를 **내 프로젝트에 Connect** (환경: Production, Preview, Development 모두 체크)
5. 프로젝트 **Settings → Environment Variables** 에 `MONGODB_URI` 가 자동으로 생긴 걸 확인
6. **Deployments → 맨 위 배포의 ⋯ → Redeploy** (환경변수는 재배포해야 반영돼요)
7. `/setup` 에서 **데이터베이스 🟢** 확인

> 💡 앱은 `MONGODB_URI` 를 먼저 찾고, 없으면 `MONGODB_URL`, 이름이 `_MONGODB_URI` 로 끝나는 변수
> (연결할 때 접두사를 붙인 경우, 예: `STORAGE_MONGODB_URI`), `mongodb` 로 시작하는 `DATABASE_URL` 순서로 찾아요.
>
> 연결 실패가 나오면: Atlas 화면의 **Network Access** 에서 `0.0.0.0/0` (모든 곳 허용)이 있는지 확인하세요.
> Vercel 서버는 IP가 계속 바뀌기 때문에 필요해요.

### 4단계. Cloudflare R2 (이미지 저장소)

1. <https://dash.cloudflare.com/sign-up> 에서 가입
2. 왼쪽 메뉴 **R2 Object Storage** → 처음이면 결제 수단 등록 후 R2 활성화 (무료 한도 안에서는 0원)
3. **Create bucket** → 이름 입력(예: `idea-board`) → **Create bucket**
4. R2 첫 화면 오른쪽의 **Account ID** 를 복사 → 이게 `R2_ACCOUNT_ID`
5. R2 첫 화면 **Manage R2 API Tokens** (또는 **API → Manage API tokens**) → **Create API token**
   - Permissions: **Object Read & Write**
   - Specify bucket: 방금 만든 버킷만 선택
   - **Create API Token** → 나오는 **Access Key ID**, **Secret Access Key** 복사
     (Secret은 이 화면에서만 보여요! 꼭 지금 복사)
6. Vercel 프로젝트 **Settings → Environment Variables** 에 하나씩 추가

   | 이름 | 값 |
   | --- | --- |
   | `R2_ACCOUNT_ID` | 4번의 Account ID |
   | `R2_ACCESS_KEY_ID` | 5번의 Access Key ID |
   | `R2_SECRET_ACCESS_KEY` | 5번의 Secret Access Key |
   | `R2_BUCKET` | 3번의 버킷 이름 |
   | `R2_PUBLIC_URL` (선택) | 버킷 **Settings → Public access** 에서 r2.dev 주소나 커스텀 도메인을 켰다면 그 주소 |

   `R2_PUBLIC_URL` 이 없어도 이미지는 보여요. (앱 서버의 `/api/image/...` 를 거쳐서 보여 줍니다)
7. **Redeploy** 후 `/setup` 에서 **파일 저장소 🟢** 확인

### 5단계. 관리자 비밀번호

1. Vercel **Settings → Environment Variables** 에 `ADMIN_PASSWORD` 추가 (길고 추측 어려운 값)
2. **Redeploy** → `/setup` 에서 **관리자 비밀번호 🟢** 확인

🎉 초록불 3개면 끝! 홈에서 아이디어를 올려 보세요.

### (선택) Deploy 버튼으로 한 번에

R2 키와 관리자 비밀번호를 미리 준비했다면 아래 버튼으로 1·2·4·5단계를 한 번에 할 수 있어요.
(배포 후 3단계 MongoDB Atlas 추가는 따로 해야 합니다.)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2F2xteam%2Fwebapp-starter&env=R2_ACCOUNT_ID,R2_ACCESS_KEY_ID,R2_SECRET_ACCESS_KEY,R2_BUCKET,ADMIN_PASSWORD&envDescription=Cloudflare%20R2%20%ED%82%A4%EC%99%80%20%EA%B4%80%EB%A6%AC%EC%9E%90%20%EB%B9%84%EB%B0%80%EB%B2%88%ED%98%B8&envLink=https%3A%2F%2Fgithub.com%2F2xteam%2Fwebapp-starter%2Fblob%2Fmain%2F.env.example&project-name=my-idea-app&repository-name=my-idea-app)

---

## 내 컴퓨터에서 실행하기

[Node.js](https://nodejs.org) (LTS 버전)를 먼저 설치하세요.

```bash
git clone https://github.com/내아이디/my-idea-app.git
cd my-idea-app
npm i                         # 필요한 라이브러리 설치
cp .env.example .env.local    # 환경변수 파일 만들기 → 값 채우기
npm run dev                   # 개발 서버 실행
```

브라우저에서 <http://localhost:3000> 을 엽니다.

- `.env.local` 값은 Vercel **Settings → Environment Variables** 에서 복사해 오면 돼요.
  (또는 [Vercel CLI](https://vercel.com/docs/cli)로 `vercel env pull .env.local`)
- 환경변수가 하나도 없어도 앱은 켜져요. 홈에 "/setup 에서 셋팅을 확인하세요" 안내가 나옵니다.
- 배포용 빌드가 되는지 확인: `npm run build`

## /setup — 셋팅 확인

`https://내주소/setup` 에서 세 가지를 초록🟢/빨강🔴으로 보여 줍니다.

| 항목 | 확인하는 것 |
| --- | --- |
| 데이터베이스 | `MONGODB_URI` 가 있는지 + 실제로 접속(ping)되는지 |
| 파일 저장소 | R2 변수 4개가 있는지 + 실제로 버킷에 접근되는지 |
| 관리자 비밀번호 | `ADMIN_PASSWORD` 가 있는지 |

빨간 항목에는 어떤 환경변수를 어디서 넣으면 되는지 한 줄 안내가 나와요. 비밀값 자체는 화면에 보이지 않습니다.

## /admin — 관리자

1. `https://내주소/admin` → `ADMIN_PASSWORD` 로 로그인 (7일 유지, httpOnly 쿠키)
2. 전체/숨김/이미지 개수 통계
3. 아이디어 표에서
   - **숨기기 / 보이기**: 홈 목록에서 감추기 (데이터는 남아 있음)
   - **삭제**: DB의 글과 R2의 이미지를 함께 삭제 (되돌릴 수 없음)

---

## 내 아이디어로 바꾸는 법

딱 이 순서로 고치면 덜 헷갈려요.

1. **모델 필드 바꾸기** — `models/Idea.ts`
   어떤 정보를 저장할지 정합니다. 예) 맛집 지도라면 `name`, `address`, `rating`
   (이름까지 바꾸고 싶으면 `Idea` → `Place` 처럼 바꾸고 import 하는 곳도 같이 바꿔요)
2. **페이지 바꾸기** — `app/new/IdeaForm.tsx`(입력 칸), `app/actions.ts`(저장), `app/page.tsx`(목록 카드)
   모델에 추가한 필드를 입력받고, 저장하고, 보여 주게 합니다.
3. **admin 표 바꾸기** — `app/admin/page.tsx`
   표의 `<th>`, `<td>` 칸을 새 필드에 맞게 바꿉니다.

바꾼 뒤 `npm run build` 가 통과하면 GitHub에 올리세요(push). Vercel이 자동으로 다시 배포합니다.

### AI(클로드 등)에게 줄 프롬프트 예시

> **예시 1 — 주제 바꾸기**
> 이 프로젝트는 Next.js + mongoose + R2로 만든 "아이디어 보드"야. 이걸 "우리 동네 맛집 공유" 앱으로 바꿔 줘.
> 맛집은 이름, 주소, 별점(1~5), 한줄평, 사진 1장을 가져. models/Idea.ts → app/actions.ts·app/new·app/page.tsx → app/admin/page.tsx 순서로 고치고,
> 파일마다 맨 위에 "이 파일이 하는 일" 한국어 주석은 유지해 줘. 마지막에 npm run build 가 통과하는지 확인해 줘.

> **예시 2 — 기능 하나 추가**
> 아이디어마다 "좋아요" 버튼을 달고 싶어. models/Idea.ts 에 likes 숫자 필드를 추가하고,
> 홈 카드에 버튼을 넣어서 누르면 1씩 늘어나게 해 줘(로그인 없음). admin 표에도 좋아요 수 칸을 추가해 줘.
> 새 라이브러리는 설치하지 말고 지금 쓰는 방식(서버 액션)대로 해 줘.

> **예시 3 — 에러 고치기**
> /setup 에서 데이터베이스가 빨간불이고 아래 에러가 나와. 무슨 뜻인지 초보자에게 설명하듯 알려 주고,
> Vercel이나 Atlas 화면에서 뭘 눌러야 하는지 순서대로 알려 줘.
> (에러 내용 붙여 넣기)

---

## 무료 한도 요약

| 서비스 | 무료 플랜 | 핵심 한도 |
| --- | --- | --- |
| MongoDB Atlas | M0 (Free) | 저장 공간 **512MB** |
| Cloudflare R2 | Free tier | 저장 **10GB/월**, 밖으로 내보내는 트래픽(egress) **무료** |
| Vercel | Hobby | 개인·**비상업** 용도만 |

(한도는 바뀔 수 있으니 각 서비스의 가격 페이지를 확인하세요.)

> ⚠️ **돈을 받는 서비스(광고·결제 포함)라면 Vercel Hobby가 아니라 Pro 플랜이 필요합니다.**

## 자주 막히는 곳

- **환경변수를 넣었는데 그대로 빨간불** → Redeploy 안 함. 환경변수는 재배포해야 반영돼요.
- **DB 연결 실패 (timed out)** → Atlas **Network Access** 에 `0.0.0.0/0` 추가
- **R2 접근 실패 (403 / Access Denied)** → API 토큰 권한이 Object Read & Write 인지, 그 버킷에 적용됐는지 확인
- **이미지 업로드 실패** → 4MB 이하 이미지인지 확인 (Vercel 요청 크기 한도 때문)
- **갑자기 DB 연결 시간 초과** → 무료(M0) 클러스터는 오래 안 쓰면 자동 일시정지돼요. Atlas 대시보드에서 **Resume**
- **빌드는 성공인데 `/`가 404** → Vercel 프로젝트의 Framework Preset이 Next.js인지 확인 (이 템플릿은 `vercel.json`에 고정해 둠)
