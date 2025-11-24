# GitHub 레포지토리 구조 설명서

## 📋 목차
1. [프로젝트 개요](#프로젝트-개요)
2. [전체 폴더 구조](#전체-폴더-구조)
3. [주요 폴더 및 파일 설명](#주요-폴더-및-파일-설명)
4. [설치 및 실행 방법](#설치-및-실행-방법)
5. [주요 기술 스택](#주요-기술-스택)
6. [핵심 기능 설명](#핵심-기능-설명)

---

## 프로젝트 개요

### 프로젝트명
**AI 기반 설문조사 분석 시스템**

### 목적
엑셀 또는 CSV 형식의 설문조사 데이터를 업로드하면, 인공지능(AI)이 자동으로 질문 유형을 분류하고 통계 분석 결과를 시각화하여 제공하는 웹 애플리케이션입니다.

### 주요 기능
- **파일 업로드**: 엑셀(.xlsx) 또는 CSV 파일 형식의 설문조사 데이터 업로드
- **AI 자동 분류**: 인공지능을 활용한 질문 유형 자동 분류 (객관식, 척도형, 주관식 등)
- **통계 분석**: 각 질문 유형별 통계 데이터 자동 계산
- **시각화**: 차트와 그래프를 통한 분석 결과 시각화
- **AI 인사이트**: 개별 질문에 대한 AI 기반 분석 및 인사이트 제공
- **보고서 내보내기**: 분석 결과를 이미지 형태로 다운로드

---

## 전체 폴더 구조

```
프로젝트_루트/
│
├── docs/                          # 📚 프로젝트 문서 폴더
│   ├── PROGRAM_SPECIFICATION.md   # 프로그램 사양서
│   ├── PROGRAM_DESIGN.md          # 프로그램 설계서
│   ├── SYSTEM_DESIGN.md           # 시스템 설계서
│   └── REPOSITORY_GUIDE.md        # 레포지토리 구조 설명서 (본 문서)
│
├── public/                        # 🌐 공개 정적 파일 폴더
│   ├── favicon.ico                # 웹사이트 아이콘
│   ├── robots.txt                 # 검색엔진 크롤러 설정 파일
│   └── placeholder.svg            # 기본 이미지 파일
│
├── src/                           # 💻 소스 코드 폴더 (프론트엔드)
│   ├── assets/                    # 이미지, 로고 등 정적 자원
│   │   ├── google-logo.png
│   │   ├── google-logo2.png
│   │   ├── gunwi-brand-logo.jpg
│   │   ├── gunwi-brand-logo2.jpg
│   │   ├── gunwi-emblem.png
│   │   └── gunwi-logo.png
│   │
│   ├── components/                # 재사용 가능한 UI 컴포넌트
│   │   ├── survey/                # 설문조사 관련 컴포넌트
│   │   │   ├── FileUpload.tsx              # 파일 업로드 컴포넌트
│   │   │   ├── GovernmentSurveyUpload.tsx  # 정부 설문조사 업로드
│   │   │   ├── QuestionAnalyzer.tsx        # 질문 분석기
│   │   │   ├── ReportExporter.tsx          # 보고서 내보내기
│   │   │   ├── SurveyDashboard.tsx         # 설문조사 대시보드
│   │   │   └── charts/                     # 차트 컴포넌트
│   │   │       ├── LongTextSummary.tsx     # 장문 텍스트 요약
│   │   │       ├── MultipleChoiceChart.tsx # 복수선택 차트
│   │   │       ├── ScaleChart.tsx          # 척도형 차트
│   │   │       ├── SingleChoiceChart.tsx   # 단일선택 차트
│   │   │       └── WordCloudChart.tsx      # 워드클라우드 차트
│   │   │
│   │   └── ui/                    # 기본 UI 컴포넌트 (버튼, 카드 등)
│   │       ├── accordion.tsx
│   │       ├── alert.tsx
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── dialog.tsx
│   │       └── ... (기타 30+ UI 컴포넌트)
│   │
│   ├── hooks/                     # 커스텀 React 훅
│   │   ├── use-mobile.tsx         # 모바일 감지 훅
│   │   └── use-toast.ts           # 토스트 알림 훅
│   │
│   ├── integrations/              # 외부 서비스 연동
│   │   └── supabase/              # Supabase 백엔드 연동
│   │       ├── client.ts          # Supabase 클라이언트 설정
│   │       └── types.ts           # 데이터베이스 타입 정의
│   │
│   ├── lib/                       # 유틸리티 함수
│   │   └── utils.ts               # 공통 유틸리티 함수
│   │
│   ├── pages/                     # 페이지 컴포넌트
│   │   ├── Index.tsx              # 메인 페이지
│   │   └── NotFound.tsx           # 404 에러 페이지
│   │
│   ├── App.css                    # 전역 스타일
│   ├── App.tsx                    # 앱 루트 컴포넌트
│   ├── index.css                  # 전역 CSS 및 디자인 토큰
│   ├── main.tsx                   # 앱 진입점
│   └── vite-env.d.ts              # Vite 타입 정의
│
├── supabase/                      # ⚡ 백엔드 서버리스 함수
│   ├── functions/                 # Edge Functions (API 엔드포인트)
│   │   ├── analyze-question/      # 개별 질문 AI 분석
│   │   │   └── index.ts
│   │   ├── analyze-sentiment/     # 감정 분석
│   │   │   └── index.ts
│   │   └── analyze-survey-questions/  # 전체 설문 질문 분류
│   │       └── index.ts
│   │
│   └── config.toml                # Supabase 설정 파일
│
├── .env                           # 🔒 환경 변수 파일 (API 키 등)
├── .gitignore                     # Git 제외 파일 목록
├── README.md                      # 프로젝트 소개 문서
├── package.json                   # 프로젝트 의존성 및 스크립트
├── package-lock.json              # 의존성 버전 잠금 파일
├── tsconfig.json                  # TypeScript 설정
├── vite.config.ts                 # Vite 빌드 도구 설정
├── tailwind.config.ts             # Tailwind CSS 스타일 설정
├── postcss.config.js              # PostCSS 설정
├── eslint.config.js               # ESLint 코드 품질 검사 설정
├── components.json                # UI 컴포넌트 설정
└── bun.lockb                      # Bun 패키지 관리자 잠금 파일
```

---

## 주요 폴더 및 파일 설명

### 📚 docs/ - 프로젝트 문서 폴더
프로젝트의 기획, 설계, 구조 등을 설명하는 문서들이 저장된 폴더입니다.

- **PROGRAM_SPECIFICATION.md**: 프로그램의 기능 요구사항과 사양을 정의한 문서
- **PROGRAM_DESIGN.md**: 프로그램의 구조와 설계 방식을 설명한 문서
- **SYSTEM_DESIGN.md**: 시스템의 아키텍처와 데이터 흐름을 설명한 문서
- **REPOSITORY_GUIDE.md**: GitHub 레포지토리 구조를 설명한 문서 (본 문서)

### 🌐 public/ - 공개 정적 파일 폴더
웹사이트에서 직접 접근 가능한 정적 파일들이 저장된 폴더입니다.

- **favicon.ico**: 브라우저 탭에 표시되는 웹사이트 아이콘
- **robots.txt**: 검색엔진 크롤러의 접근을 제어하는 설정 파일
- **placeholder.svg**: 기본 이미지 파일

### 💻 src/ - 소스 코드 폴더
프론트엔드(사용자가 보는 화면) 관련 모든 소스 코드가 저장된 폴더입니다.

#### src/assets/ - 정적 자원 폴더
이미지, 로고 등의 파일이 저장된 폴더입니다.
- 군위군 로고, 엠블럼, 구글 로고 등의 이미지 파일

#### src/components/ - 컴포넌트 폴더
재사용 가능한 UI 구성 요소들이 저장된 폴더입니다.

**📊 survey/ - 설문조사 관련 컴포넌트**
- **FileUpload.tsx**: 엑셀/CSV 파일을 업로드하는 컴포넌트
- **GovernmentSurveyUpload.tsx**: 정부 표준 설문조사 양식을 업로드하는 컴포넌트
- **QuestionAnalyzer.tsx**: 질문을 AI로 분석하고 분류하는 컴포넌트
- **ReportExporter.tsx**: 분석 결과를 이미지로 내보내는 컴포넌트
- **SurveyDashboard.tsx**: 설문조사 분석 결과를 보여주는 대시보드 컴포넌트

**📈 charts/ - 차트 컴포넌트**
- **SingleChoiceChart.tsx**: 단일 선택형 질문의 결과를 도넛 차트로 표시
- **MultipleChoiceChart.tsx**: 복수 선택형 질문의 결과를 막대 차트로 표시
- **ScaleChart.tsx**: 척도형 질문의 결과를 막대 차트로 표시
- **LongTextSummary.tsx**: 장문형 질문의 답변을 AI로 요약하여 표시
- **WordCloudChart.tsx**: 단문형 질문의 답변을 워드클라우드로 표시

**🎨 ui/ - 기본 UI 컴포넌트**
버튼, 카드, 다이얼로그 등 재사용 가능한 기본 UI 컴포넌트들이 저장된 폴더입니다.
(shadcn/ui 라이브러리 기반)

#### src/hooks/ - 커스텀 훅 폴더
React의 기능을 확장한 사용자 정의 훅(Hook)이 저장된 폴더입니다.

- **use-mobile.tsx**: 현재 화면이 모바일인지 감지하는 훅
- **use-toast.ts**: 화면에 알림 메시지를 표시하는 훅

> **용어 설명**: React Hook은 함수형 컴포넌트에서 상태 관리나 부수 효과를 처리할 수 있게 해주는 React의 기능입니다.

#### src/integrations/ - 외부 서비스 연동 폴더
외부 서비스와 연동하기 위한 코드가 저장된 폴더입니다.

**supabase/ - Supabase 백엔드 연동**
- **client.ts**: Supabase와 연결하기 위한 클라이언트 설정
- **types.ts**: 데이터베이스의 테이블 구조를 TypeScript 타입으로 정의

> **용어 설명**: Supabase는 데이터베이스, 인증, 서버리스 함수 등을 제공하는 백엔드 서비스입니다.

#### src/lib/ - 유틸리티 함수 폴더
여러 곳에서 공통으로 사용되는 유틸리티 함수들이 저장된 폴더입니다.

- **utils.ts**: CSS 클래스를 병합하는 등의 공통 유틸리티 함수

#### src/pages/ - 페이지 폴더
사용자가 접근할 수 있는 각 페이지 컴포넌트가 저장된 폴더입니다.

- **Index.tsx**: 메인 페이지 (설문조사 업로드 및 분석 화면)
- **NotFound.tsx**: 404 에러 페이지 (존재하지 않는 페이지 접근 시)

#### src/ 루트 파일들
- **App.tsx**: 애플리케이션의 루트 컴포넌트
- **main.tsx**: 애플리케이션의 진입점 (가장 먼저 실행되는 파일)
- **index.css**: 전역 CSS 스타일 및 디자인 시스템 토큰
- **App.css**: 애플리케이션 전역 스타일
- **vite-env.d.ts**: Vite 환경의 TypeScript 타입 정의

### ⚡ supabase/ - 백엔드 서버리스 함수
서버 없이 실행되는 백엔드 함수들이 저장된 폴더입니다.

#### functions/ - Edge Functions 폴더
API 엔드포인트 역할을 하는 서버리스 함수들이 저장된 폴더입니다.

**analyze-survey-questions/**
- **기능**: 업로드된 설문조사의 모든 질문을 AI로 분석하여 유형 분류
- **입력**: 설문조사의 각 컬럼(질문) 데이터
- **출력**: 각 질문의 유형 (단일선택, 복수선택, 척도형, 단문형, 장문형)
- **AI 모델**: OpenAI GPT-4o-mini

**analyze-question/**
- **기능**: 개별 질문에 대한 AI 기반 인사이트 생성
- **입력**: 질문 데이터 및 통계 정보
- **출력**: 질문에 대한 AI 분석 및 인사이트
- **AI 모델**: OpenAI GPT-4o-mini

**analyze-sentiment/**
- **기능**: 텍스트 답변의 감정 분석
- **입력**: 텍스트 답변 데이터
- **출력**: 긍정/부정/중립 감정 분석 결과
- **AI 모델**: OpenAI GPT-4o-mini

> **용어 설명**: Edge Functions는 서버를 직접 관리하지 않고도 백엔드 로직을 실행할 수 있는 서버리스 함수입니다. 필요할 때만 실행되어 비용 효율적입니다.

#### config.toml - Supabase 설정 파일
Supabase 프로젝트의 설정을 정의하는 파일입니다.
- 프로젝트 ID
- Edge Functions별 JWT 인증 설정

### 🔧 루트 레벨 설정 파일들

#### .env - 환경 변수 파일
API 키, 데이터베이스 URL 등 민감한 정보나 환경별로 달라지는 설정값을 저장하는 파일입니다.
> **주의**: 이 파일은 Git에 업로드되지 않으며, 각 개발자가 로컬에서 직접 생성해야 합니다.

#### package.json - 프로젝트 메타데이터 및 의존성
- 프로젝트명, 버전, 설명 등의 메타데이터
- 프로젝트에서 사용하는 외부 라이브러리 목록 (의존성)
- 실행 가능한 스크립트 명령어 (개발 서버 실행, 빌드 등)

#### tsconfig.json - TypeScript 설정
TypeScript 컴파일러의 동작 방식을 설정하는 파일입니다.
- 컴파일 대상 JavaScript 버전
- 모듈 시스템
- 타입 체크 엄격도 등

> **용어 설명**: TypeScript는 JavaScript에 타입 시스템을 추가한 프로그래밍 언어로, 코드의 안정성과 유지보수성을 높여줍니다.

#### vite.config.ts - Vite 빌드 도구 설정
Vite 빌드 도구의 동작 방식을 설정하는 파일입니다.
- 개발 서버 설정
- 빌드 최적화 설정
- 플러그인 설정 등

> **용어 설명**: Vite는 빠른 개발 서버와 효율적인 빌드를 제공하는 최신 프론트엔드 빌드 도구입니다.

#### tailwind.config.ts - Tailwind CSS 설정
Tailwind CSS 프레임워크의 디자인 시스템을 설정하는 파일입니다.
- 색상 팔레트
- 폰트 설정
- 반응형 브레이크포인트
- 커스텀 디자인 토큰 등

> **용어 설명**: Tailwind CSS는 유틸리티 클래스 기반의 CSS 프레임워크로, 빠르고 일관된 UI 개발을 가능하게 합니다.

#### eslint.config.js - ESLint 코드 품질 검사 설정
코드 품질과 스타일을 자동으로 검사하는 ESLint의 규칙을 설정하는 파일입니다.

#### .gitignore - Git 제외 파일 목록
Git 버전 관리에서 제외할 파일 및 폴더 목록을 정의합니다.
- node_modules/ (외부 라이브러리)
- .env (환경 변수)
- 빌드 결과물 등

---

## 설치 및 실행 방법

### 📋 필수 요구사항
프로젝트를 실행하기 위해 필요한 소프트웨어:

1. **Node.js** (버전 18 이상)
   - JavaScript 런타임 환경
   - 다운로드: [https://nodejs.org/](https://nodejs.org/)

2. **npm** 또는 **bun**
   - Node.js 패키지 관리자 (Node.js 설치 시 npm 자동 설치됨)
   - bun은 더 빠른 대체 패키지 관리자 (선택사항)

3. **Git**
   - 버전 관리 시스템
   - 다운로드: [https://git-scm.com/](https://git-scm.com/)

### 🚀 설치 단계

#### 1단계: 레포지토리 복제 (Clone)
터미널(명령 프롬프트)에서 다음 명령어를 실행합니다:

```bash
# GitHub에서 프로젝트 코드 다운로드
git clone <YOUR_GIT_URL>

# 프로젝트 폴더로 이동
cd <YOUR_PROJECT_NAME>
```

#### 2단계: 의존성 설치
프로젝트에 필요한 외부 라이브러리를 설치합니다:

```bash
# npm을 사용하는 경우
npm install

# 또는 bun을 사용하는 경우
bun install
```

이 명령어는 `package.json` 파일에 명시된 모든 라이브러리를 자동으로 다운로드하고 설치합니다.

#### 3단계: 환경 변수 설정
프로젝트 루트 폴더에 `.env` 파일을 생성하고 다음 내용을 입력합니다:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

> **주의**: `your_supabase_project_url`과 `your_supabase_anon_key`는 실제 Supabase 프로젝트의 정보로 교체해야 합니다.

**Supabase 프로젝트 정보 확인 방법:**
1. [https://supabase.com/](https://supabase.com/) 접속 및 로그인
2. 프로젝트 선택
3. Settings → API 메뉴에서 URL과 anon key 확인

#### 4단계: Supabase Edge Functions 설정 (선택사항)
백엔드 AI 분석 기능을 사용하려면 Supabase CLI를 설치하고 Edge Functions를 배포해야 합니다.

**Supabase CLI 설치:**
```bash
npm install -g supabase
```

**Supabase 로그인:**
```bash
supabase login
```

**Edge Functions 배포:**
```bash
# 프로젝트와 Supabase 연결
supabase link --project-ref <your-project-ref>

# 모든 함수 배포
supabase functions deploy

# 또는 개별 함수 배포
supabase functions deploy analyze-survey-questions
supabase functions deploy analyze-question
supabase functions deploy analyze-sentiment
```

**Edge Functions 환경 변수 설정:**
Supabase Dashboard에서 Edge Functions의 환경 변수를 설정해야 합니다.
1. Supabase Dashboard → Edge Functions
2. 각 함수 선택 → Settings
3. Secrets 섹션에서 `OPENAI_API_KEY` 추가

#### 5단계: 개발 서버 실행
모든 설정이 완료되면 개발 서버를 실행합니다:

```bash
# npm을 사용하는 경우
npm run dev

# 또는 bun을 사용하는 경우
bun run dev
```

개발 서버가 실행되면 브라우저에서 [http://localhost:8080](http://localhost:8080)으로 접속하여 애플리케이션을 확인할 수 있습니다.

### 🏗️ 프로덕션 빌드
배포용 최적화된 빌드를 생성하려면:

```bash
# npm을 사용하는 경우
npm run build

# 또는 bun을 사용하는 경우
bun run build
```

빌드 결과물은 `dist/` 폴더에 생성됩니다.

---

## 주요 기술 스택

### 🎨 프론트엔드 (사용자 화면)

#### 핵심 프레임워크
- **React 18.3.1**: 사용자 인터페이스를 구축하기 위한 JavaScript 라이브러리
- **TypeScript**: JavaScript에 타입 안정성을 추가한 언어
- **Vite**: 빠른 개발 환경과 최적화된 빌드를 제공하는 빌드 도구

#### UI 라이브러리 및 스타일링
- **Tailwind CSS**: 유틸리티 클래스 기반의 CSS 프레임워크
- **Radix UI**: 접근성이 높은 UI 컴포넌트 라이브러리
- **shadcn/ui**: Radix UI 기반의 커스터마이징 가능한 컴포넌트 컬렉션
- **Lucide React**: 아이콘 라이브러리

#### 데이터 시각화
- **Recharts**: React용 차트 라이브러리
  - 도넛 차트, 막대 차트, 선 차트 등 다양한 차트 지원

#### 데이터 처리
- **xlsx**: 엑셀 파일 읽기/쓰기 라이브러리
- **papaparse**: CSV 파일 파싱 라이브러리

#### 기타 라이브러리
- **React Router DOM**: 페이지 라우팅 관리
- **TanStack Query**: 서버 상태 관리 및 데이터 캐싱
- **React Hook Form**: 폼 상태 관리 및 유효성 검사
- **Zod**: TypeScript 우선 스키마 유효성 검사 라이브러리
- **html2canvas**: HTML 요소를 이미지로 변환하는 라이브러리 (보고서 내보내기 기능)
- **Sonner**: 토스트 알림 라이브러리

### ⚡ 백엔드 (서버 및 데이터베이스)

#### 백엔드 플랫폼
- **Supabase**: 오픈소스 Firebase 대안
  - PostgreSQL 데이터베이스
  - 인증 시스템
  - 스토리지
  - Edge Functions (서버리스 함수)

#### Edge Functions
- **Deno**: 서버리스 함수 실행 환경
- **TypeScript**: Edge Functions 개발 언어

#### AI 서비스
- **OpenAI API**: GPT-4o-mini 모델을 활용한 AI 분석
  - 질문 유형 자동 분류
  - 인사이트 생성
  - 감정 분석

### 🛠️ 개발 도구

- **ESLint**: 코드 품질 검사 도구
- **PostCSS**: CSS 후처리 도구
- **Git**: 버전 관리 시스템

---

## 핵심 기능 설명

### 1. 📤 파일 업로드 기능
**구현 위치**: `src/components/survey/FileUpload.tsx`, `src/components/survey/GovernmentSurveyUpload.tsx`

**기능 설명**:
- 사용자가 엑셀(.xlsx) 또는 CSV 파일을 업로드할 수 있습니다.
- 업로드된 파일은 클라이언트(브라우저)에서 직접 파싱됩니다.
- 두 가지 업로드 방식 지원:
  1. **Google Survey 방식**: 일반 설문조사 파일 업로드
  2. **Government Survey 방식**: 정부 표준 양식 설문조사 파일 업로드

**사용 라이브러리**:
- `xlsx`: 엑셀 파일 읽기
- `papaparse`: CSV 파일 파싱

### 2. 🤖 AI 기반 질문 분류
**구현 위치**: `src/components/survey/QuestionAnalyzer.tsx`, `supabase/functions/analyze-survey-questions/`

**기능 설명**:
- 업로드된 설문조사의 각 질문(컬럼)을 자동으로 분석하여 유형을 분류합니다.
- AI 우선 접근 방식: AI 분류 실패 시 규칙 기반 분류로 폴백

**질문 유형**:
1. **단일선택형 (Single Choice)**: 하나만 선택하는 객관식 질문
2. **복수선택형 (Multiple Choice)**: 여러 개 선택 가능한 객관식 질문
3. **척도형 (Scale)**: 숫자로 평가하는 질문 (예: 1-5점 척도)
4. **단문형 (Short Text)**: 짧은 텍스트 답변
5. **장문형 (Long Text)**: 긴 텍스트 답변

**AI 분류 프로세스**:
1. 프론트엔드에서 각 컬럼의 샘플 데이터를 Edge Function으로 전송
2. Edge Function이 OpenAI GPT-4o-mini 모델을 호출하여 질문 유형 분류
3. AI 분류 결과를 프론트엔드로 반환
4. AI 분류 실패 시 규칙 기반 로직으로 분류

**사용 기술**:
- OpenAI GPT-4o-mini API
- Supabase Edge Functions

### 3. 📊 통계 계산 및 시각화
**구현 위치**: `src/components/survey/QuestionAnalyzer.tsx`, `src/components/survey/charts/`

**기능 설명**:
각 질문 유형별로 적절한 통계를 계산하고 차트로 시각화합니다.

**질문 유형별 통계 및 차트**:

#### 단일선택형 (Single Choice)
- **통계**: 각 선택지별 응답 수 및 비율
- **차트**: 도넛 차트 (Donut Chart)
- **구현**: `SingleChoiceChart.tsx`

#### 복수선택형 (Multiple Choice)
- **통계**: 각 선택지별 선택 횟수 및 비율
- **차트**: 가로 막대 차트 (Horizontal Bar Chart)
- **구현**: `MultipleChoiceChart.tsx`

#### 척도형 (Scale)
- **통계**: 평균, 최빈값, 분포
- **차트**: 세로 막대 차트 (Vertical Bar Chart)
- **구현**: `ScaleChart.tsx`

#### 단문형 (Short Text)
- **통계**: 단어 빈도 분석
- **시각화**: 워드클라우드 (Word Cloud)
- **구현**: `WordCloudChart.tsx`

#### 장문형 (Long Text)
- **처리**: AI 기반 요약
- **구현**: `LongTextSummary.tsx`

**사용 라이브러리**:
- Recharts: 차트 렌더링

### 4. 💡 AI 인사이트 생성
**구현 위치**: `supabase/functions/analyze-question/`

**기능 설명**:
- 각 질문에 대해 개별적으로 AI 기반 인사이트를 생성합니다.
- 사용자가 "AI 분석" 버튼을 클릭하면 실행됩니다.
- 질문 유형과 통계 데이터를 기반으로 맞춤형 인사이트 제공

**인사이트 내용**:
- 주요 트렌드 및 패턴 분석
- 특이사항 및 주목할 점
- 개선 제안 및 액션 아이템

**사용 기술**:
- OpenAI GPT-4o-mini API
- Supabase Edge Functions

### 5. 📄 보고서 내보내기
**구현 위치**: `src/components/survey/ReportExporter.tsx`

**기능 설명**:
- 분석 결과를 이미지 파일로 다운로드할 수 있습니다.
- 각 질문별로 차트와 통계를 이미지로 변환하여 저장
- PNG 형식 지원

**사용 라이브러리**:
- html2canvas: HTML 요소를 캔버스로 변환

### 6. 📱 반응형 디자인
**구현 위치**: 전체 컴포넌트

**기능 설명**:
- 데스크톱, 태블릿, 모바일 등 다양한 화면 크기에 대응
- Tailwind CSS의 반응형 유틸리티 클래스 활용
- `use-mobile` 훅을 통한 모바일 감지

---

## 🔐 보안 고려사항

### 환경 변수 관리
- `.env` 파일은 Git에 커밋되지 않도록 `.gitignore`에 포함
- API 키 등 민감한 정보는 반드시 환경 변수로 관리

### Edge Functions 보안
- 현재 JWT 인증이 비활성화되어 있음 (`verify_jwt = false`)
- 프로덕션 환경에서는 JWT 인증 활성화 권장
- API 요청 제한(Rate Limiting) 설정 권장

### CORS (Cross-Origin Resource Sharing)
- Edge Functions에서 CORS 헤더 설정으로 특정 도메인만 접근 허용 가능

---

## 🚀 배포 가이드

### Lovable Platform 배포
프로젝트가 Lovable 플랫폼에서 생성된 경우:
1. Lovable 에디터에서 "Publish" 버튼 클릭
2. 자동으로 스테이징 환경에 배포됨
3. 커스텀 도메인 연결 가능 (유료 플랜)

### Vercel 배포
1. [Vercel](https://vercel.com/)에 GitHub 레포지토리 연결
2. 자동으로 빌드 및 배포
3. 환경 변수 설정 (Supabase URL, API 키 등)

### Netlify 배포
1. [Netlify](https://netlify.com/)에 GitHub 레포지토리 연결
2. 빌드 명령어 설정: `npm run build`
3. 퍼블리시 디렉토리 설정: `dist`
4. 환경 변수 설정

### 자체 서버 배포
1. 프로덕션 빌드 생성: `npm run build`
2. `dist/` 폴더의 파일을 웹 서버에 업로드
3. Nginx, Apache 등의 웹 서버 설정

---

## 📞 문의 및 지원

### 기술 문의
프로젝트 관련 기술적인 문의사항이 있으시면 다음을 참고하세요:

- **Lovable 공식 문서**: [https://docs.lovable.dev/](https://docs.lovable.dev/)
- **Supabase 문서**: [https://supabase.com/docs](https://supabase.com/docs)
- **React 문서**: [https://react.dev/](https://react.dev/)

### 프로젝트 문서
더 자세한 정보는 다음 문서를 참고하세요:
- `docs/PROGRAM_SPECIFICATION.md`: 프로그램 사양서
- `docs/PROGRAM_DESIGN.md`: 프로그램 설계서
- `docs/SYSTEM_DESIGN.md`: 시스템 설계서

---

## 📝 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다.

---

## 🔄 버전 이력

- **v1.0.0** (2024): 초기 버전 릴리스
  - AI 기반 질문 분류 기능
  - 통계 분석 및 차트 시각화
  - 보고서 내보내기 기능

---

## 부록: 용어 설명

### 프론트엔드 (Frontend)
사용자가 직접 보고 상호작용하는 웹사이트의 화면 부분입니다.

### 백엔드 (Backend)
사용자에게 보이지 않는 서버, 데이터베이스 등의 시스템입니다.

### 컴포넌트 (Component)
재사용 가능한 UI의 독립적인 구성 요소입니다. 레고 블록처럼 조립하여 화면을 구성합니다.

### API (Application Programming Interface)
서로 다른 소프트웨어가 상호작용하기 위한 인터페이스입니다.

### 서버리스 (Serverless)
서버를 직접 관리하지 않고도 백엔드 코드를 실행할 수 있는 방식입니다.

### Edge Functions
사용자와 가까운 위치(엣지)에서 실행되는 서버리스 함수로, 빠른 응답 속도를 제공합니다.

### TypeScript
JavaScript에 타입 시스템을 추가하여 오류를 사전에 방지하고 코드 품질을 높이는 프로그래밍 언어입니다.

### React Hook
함수형 컴포넌트에서 상태 관리 및 생명주기 기능을 사용할 수 있게 해주는 React의 기능입니다.

### 환경 변수 (Environment Variables)
개발, 스테이징, 프로덕션 등 환경별로 다르게 설정되어야 하는 값들을 저장하는 변수입니다.

### JWT (JSON Web Token)
사용자 인증 정보를 안전하게 전달하기 위한 토큰 방식입니다.

### CORS (Cross-Origin Resource Sharing)
다른 도메인에서 리소스에 접근할 수 있도록 허용하는 보안 메커니즘입니다.

---

**문서 작성일**: 2024년  
**문서 버전**: 1.0.0  
**최종 수정일**: 2024년
