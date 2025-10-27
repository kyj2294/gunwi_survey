# AI 기반 설문조사 분석 솔루션 - 프로그램 설계서

## 문서 정보
- **작성일**: 2025-10-27
- **버전**: 1.0
- **프로젝트**: AI Survey Analyzer

---

## 1. 시스템 개요

본 솔루션은 Excel/CSV 형식의 설문조사 데이터를 업로드하면 AI가 자동으로 문항 유형을 분류하고, 각 문항별 통계 분석 및 인사이트를 제공하는 웹 기반 분석 도구입니다.

### 1.1 주요 기능
- 📊 설문 데이터 파일 업로드 (Excel, CSV)
- 🤖 AI 기반 자동 문항 분류
- 📈 문항 유형별 시각화 (차트)
- 💡 AI 분석을 통한 인사이트 제공
- 🎯 5가지 문항 유형 지원: 단일선택, 다중선택, 척도형, 단답형, 장문형

---

## 2. 시스템 아키텍처

```mermaid
graph TB
    subgraph "Frontend Layer"
        A[React SPA] --> B[File Upload]
        A --> C[Question Analyzer]
        A --> D[Survey Dashboard]
        D --> E[Chart Components]
        D --> F[AI Analysis]
    end
    
    subgraph "Backend Layer - Supabase"
        G[Edge Function: analyze-survey-questions]
        H[Edge Function: analyze-question]
    end
    
    subgraph "External API"
        I[OpenAI GPT-4o-mini]
    end
    
    B -->|CSV/Excel Data| C
    C -->|Column Analysis Request| G
    G -->|Classification Prompt| I
    I -->|Question Types + Confidence| G
    G -->|Classified Questions| C
    C -->|Analyzed Questions| D
    
    F -->|Individual Analysis Request| H
    H -->|Analysis Prompt| I
    I -->|Insight Text| H
    H -->|Analysis Result| F
    
    style A fill:#e1f5ff
    style G fill:#fff4e6
    style H fill:#fff4e6
    style I fill:#f0f0f0
```

---

## 3. 데이터 흐름

### 3.1 전체 설문 분석 플로우

```mermaid
sequenceDiagram
    participant User
    participant FileUpload
    participant QuestionAnalyzer
    participant EdgeFunc1 as analyze-survey-questions
    participant OpenAI
    participant Dashboard

    User->>FileUpload: Excel/CSV 파일 업로드
    FileUpload->>FileUpload: Papa Parse / XLSX로 파싱
    FileUpload->>QuestionAnalyzer: 파싱된 데이터 전달
    
    QuestionAnalyzer->>EdgeFunc1: 컬럼 분석 요청
    EdgeFunc1->>OpenAI: GPT-4o-mini 프롬프트 전송
    OpenAI-->>EdgeFunc1: 문항 분류 결과
    EdgeFunc1->>EdgeFunc1: AI 실패시 Rule-based 폴백
    EdgeFunc1-->>QuestionAnalyzer: 분류된 문항 리스트
    
    QuestionAnalyzer->>QuestionAnalyzer: 통계 계산
    QuestionAnalyzer->>Dashboard: 분석 완료 데이터 전달
    Dashboard->>User: 차트 및 대시보드 표시
```

### 3.2 개별 문항 AI 분석 플로우

```mermaid
sequenceDiagram
    participant User
    participant Dashboard
    participant EdgeFunc2 as analyze-question
    participant OpenAI

    User->>Dashboard: 특정 문항의 "AI 분석" 버튼 클릭
    Dashboard->>EdgeFunc2: 문항 데이터 + 통계 전송
    EdgeFunc2->>EdgeFunc2: 문항 유형별 프롬프트 생성
    EdgeFunc2->>OpenAI: GPT-4o-mini 분석 요청
    OpenAI-->>EdgeFunc2: 200-400자 인사이트
    EdgeFunc2-->>Dashboard: 분석 결과 반환
    Dashboard->>User: 접기/펼치기 영역에 표시
```

---

## 4. 핵심 컴포넌트

### 4.1 Frontend 컴포넌트

#### 4.1.1 `Index.tsx` (메인 페이지)
**역할**: 애플리케이션의 메인 진입점
```typescript
// 주요 상태 관리
- surveyData: Record<string, any>[]  // 원본 설문 데이터
- fileName: string                    // 업로드된 파일명
- analyzedQuestions: QuestionType[]   // 분석 완료된 문항들
- isAnalyzing: boolean                // 분석 진행 중 여부
```

#### 4.1.2 `FileUpload.tsx` (파일 업로드)
**역할**: Excel/CSV 파일 업로드 및 파싱
```typescript
// 사용 라이브러리
- Papa Parse: CSV 파일 파싱
- XLSX: Excel 파일 파싱

// 주요 기능
- 드래그 앤 드롭 지원
- 파일 형식 검증 (.csv, .xlsx, .xls)
- 파싱 결과를 부모 컴포넌트로 전달
```

#### 4.1.3 `QuestionAnalyzer.tsx` (문항 분석 엔진)
**역할**: 설문 데이터를 AI/규칙 기반으로 분석
```typescript
// AI 우선 분석 전략
1. Supabase Edge Function 호출 (analyze-survey-questions)
2. AI 분류 결과 수신 (타입, 신뢰도, 이유)
3. AI 실패 시 규칙 기반 폴백:
   - avgLength > 100 → long-text
   - avgLength > 20 → short-text
   - 기타 → unknown

// 통계 계산
- 각 문항 유형별로 getQuestionStats() 호출
- 분포, 평균, 키워드 등 계산
```

#### 4.1.4 `SurveyDashboard.tsx` (대시보드)
**역할**: 분석 결과 시각화 및 AI 분석 제공
```typescript
// 주요 기능
- 문항 유형별 아이콘 및 라벨 표시
- 차트 렌더링 (문항 유형별 분기)
- 개별 문항 AI 분석 버튼
- 분석 결과 접기/펼치기

// 상태 관리
- aiAnalyses: Map<string, string>  // 문항별 AI 분석 결과
- loadingAnalysis: Map<string, boolean>  // 로딩 상태
- expandedAnalysis: Map<string, boolean>  // 펼침 상태
```

#### 4.1.5 차트 컴포넌트

**`SingleChoiceChart.tsx`**
```typescript
// 단일선택형 차트
- Recharts PieChart 사용
- 선택지별 응답 수 및 비율 표시
- 색상 자동 할당
```

**`MultipleChoiceChart.tsx`**
```typescript
// 다중선택형 차트
- Recharts BarChart 사용
- 각 선택지별 선택 횟수 표시
```

**`ScaleChart.tsx`**
```typescript
// 척도형 차트
- Recharts BarChart 사용
- 평균값 표시
- 점수별 응답 분포
```

**`WordCloudChart.tsx`**
```typescript
// 단답형 워드클라우드
- 빈도 기반 단어 크기 조정
- 상위 N개 키워드 시각화
```

**`LongTextSummary.tsx`**
```typescript
// 장문형 응답 요약
- 평균 응답 길이
- 샘플 응답 표시
- 스크롤 가능한 영역
```

---

### 4.2 Backend Edge Functions

#### 4.2.1 `analyze-survey-questions` (전체 문항 분석)
**파일 위치**: `supabase/functions/analyze-survey-questions/index.ts`

**역할**: 모든 설문 컬럼을 분석하여 문항 유형 분류
```typescript
// 입력
interface AnalysisRequest {
  columns: Array<{
    column: string;      // 컬럼명
    sampleData: any[];   // 샘플 데이터
    avgLength: number;   // 평균 길이
    uniqueCount: number; // 고유값 개수
  }>;
}

// 출력
interface AnalysisResult {
  column: string;        // ⚠️ 정확한 원본 컬럼명 (중요!)
  type: QuestionType;    // 분류 타입
  reason: string;        // 분류 이유
  confidence: number;    // 신뢰도 (0-1)
  isObjective: boolean;  // 객관식 여부
}

// OpenAI 호출
- 모델: gpt-4o-mini
- max_tokens: 2000
- temperature: 0.3 (일관성 중시)
```

**중요 설계 결정**:
```typescript
// 프롬프트에 명시적으로 강조
"**중요: 응답의 'column' 필드에는 위에 제공된 정확한 컬럼명을 그대로 사용해야 합니다.**"

// 이유: 컬럼명에 번호나 특수문자가 있을 경우
// AI가 임의로 수정하면 데이터 매칭 실패 발생
```

#### 4.2.2 `analyze-question` (개별 문항 분석)
**파일 위치**: `supabase/functions/analyze-question/index.ts`

**역할**: 특정 문항에 대한 AI 인사이트 생성
```typescript
// 입력
{
  question: QuestionType,
  questionData: any[],
  stats: Statistics
}

// 문항 유형별 프롬프트 전략
switch (question.type) {
  case 'single-choice':
    // 주요 선호도, 분포 특징, 인사이트
  case 'multiple-choice':
    // 선택 조합, 선호 경향, 패턴
  case 'scale':
    // 만족도 수준, 분포 특성, 개선 방향
  case 'short-text':
    // 주요 키워드 의미, 응답 경향
  case 'long-text':
    // 의견 흐름, 감정 톤, 핵심 주제
}

// OpenAI 호출
- 모델: gpt-4o-mini
- max_tokens: 300
- temperature: 0.7
- 응답 길이: 200-400자 (한국어)
```

---

## 5. 데이터 모델

### 5.1 QuestionType Interface
```typescript
interface QuestionType {
  type: 'single-choice' | 'multiple-choice' | 'scale' | 'short-text' | 'long-text' | 'unknown';
  column: string;              // 컬럼명 (정확히 매칭되어야 함)
  label: string;               // 표시용 레이블
  data: any[];                 // 실제 응답 데이터
  classificationReason?: string;  // AI 분류 이유
  confidence?: number;         // 분류 신뢰도
  isObjective?: boolean;       // 객관식 여부
}
```

### 5.2 통계 데이터 구조

**단일선택형 / 다중선택형**
```typescript
{
  total: number;
  distribution: Array<{
    label: string;
    count: number;
    percentage: number;
  }>;
}
```

**척도형**
```typescript
{
  total: number;
  average: number;
  distribution: Array<{
    label: string;
    count: number;
  }>;
}
```

**단답형**
```typescript
{
  total: number;
  totalWords: number;
  topWords: Array<{
    text: string;
    value: number;
  }>;
}
```

**장문형**
```typescript
{
  total: number;
  averageLength: number;
  samples: string[];
}
```

---

## 6. 핵심 알고리즘

### 6.1 AI 우선 문항 분류 알고리즘

```
함수: analyzeQuestions(surveyData)
입력: 설문 원본 데이터
출력: 분석된 문항 배열

1. 컬럼 추출 및 전처리
   FOR 각 컬럼 IN surveyData:
     - sampleData 추출 (상위 10개)
     - avgLength 계산
     - uniqueCount 계산

2. AI 분류 시도
   TRY:
     response = supabase.functions.invoke('analyze-survey-questions', {
       columns: 전처리된 컬럼 데이터
     })
     
     IF AI 응답 성공:
       분류 결과 반환 (type, column, reason, confidence)
   
   CATCH AI 실패:
     규칙 기반 폴백 실행

3. 규칙 기반 폴백
   FOR 각 컬럼:
     IF avgLength > 100:
       type = 'long-text'
     ELSE IF avgLength > 20:
       type = 'short-text'
     ELSE:
       type = 'unknown'

4. 통계 계산
   FOR 각 분류된 문항:
     stats = getQuestionStats(question)
     question.statistics = stats

5. 반환
   RETURN analyzedQuestions
```

### 6.2 통계 계산 알고리즘

```
함수: getQuestionStats(question)
입력: 문항 객체
출력: 통계 데이터

SWITCH question.type:
  
  CASE 'single-choice' OR 'multiple-choice':
    counts = {}
    FOR 각 응답:
      IF 다중선택:
        FOR 각 선택지 IN 응답.split(','):
          counts[선택지.trim()]++
      ELSE:
        counts[응답]++
    
    distribution = []
    FOR 각 선택지 IN counts:
      distribution.push({
        label: 선택지,
        count: counts[선택지],
        percentage: (count / total) * 100
      })
    
    RETURN { total, distribution }
  
  CASE 'scale':
    sum = 0
    counts = {}
    FOR 각 응답:
      value = parseFloat(응답)
      sum += value
      counts[value]++
    
    average = sum / total
    RETURN { total, average, distribution }
  
  CASE 'short-text':
    allWords = []
    FOR 각 응답:
      words = 응답.split(/\s+/)
      allWords.concat(words)
    
    wordFrequency = countFrequency(allWords)
    topWords = wordFrequency.slice(0, 20)
    
    RETURN { total, totalWords: allWords.length, topWords }
  
  CASE 'long-text':
    totalLength = 0
    FOR 각 응답:
      totalLength += 응답.length
    
    averageLength = totalLength / total
    samples = 응답.slice(0, 5)
    
    RETURN { total, averageLength, samples }
```

---

## 7. 환경 설정

### 7.1 Supabase Secrets (Edge Functions)
```bash
# OpenAI API Key (필수)
OPENAI_API_KEY=sk-...

# Supabase 환경변수 (자동 주입)
SUPABASE_URL=https://bxmnukwegbimbinalcpp.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 7.2 Supabase Config
**파일**: `supabase/config.toml`
```toml
project_id = "bxmnukwegbimbinalcpp"

[functions.analyze-survey-questions]
verify_jwt = false  # 공개 접근 허용

[functions.analyze-question]
verify_jwt = false  # 공개 접근 허용
```

### 7.3 Frontend 환경변수
**파일**: `.env`
```bash
VITE_SUPABASE_URL=https://bxmnukwegbimbinalcpp.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 8. 기술 스택

### 8.1 Frontend
| 기술 | 버전 | 용도 |
|------|------|------|
| React | 18.3.1 | UI 프레임워크 |
| TypeScript | - | 타입 안정성 |
| Vite | - | 빌드 도구 |
| Tailwind CSS | - | 스타일링 |
| shadcn/ui | - | UI 컴포넌트 라이브러리 |
| Radix UI | - | 접근성 컴포넌트 |
| Recharts | 2.15.4 | 차트 라이브러리 |
| Papa Parse | 5.5.3 | CSV 파싱 |
| XLSX | 0.18.5 | Excel 파싱 |
| React Query | 5.83.0 | 서버 상태 관리 |

### 8.2 Backend
| 기술 | 버전 | 용도 |
|------|------|------|
| Supabase Edge Functions | - | 서버리스 함수 |
| Deno | 1.x | 런타임 환경 |
| OpenAI API | GPT-4o-mini | AI 분석 엔진 |

---

## 9. 주요 설계 결정사항

### 9.1 AI 우선 접근 방식 (AI-First)
**결정**: 규칙 기반보다 AI 분류를 우선 시도
**이유**:
- 복잡한 문항 형태도 유연하게 처리 가능
- 컨텍스트를 이해하여 더 정확한 분류
- 새로운 문항 유형에 대한 확장성

**폴백 전략**: AI 실패 시 간단한 규칙 기반으로 대체

### 9.2 정확한 컬럼명 반환
**결정**: AI가 원본 컬럼명을 수정하지 않도록 프롬프트 강제
**이유**:
- 컬럼명에 숫자, 특수문자 포함 가능 (예: "1. 이름", "Q1-A")
- AI가 임의로 수정하면 데이터 매칭 실패
- 프론트엔드에서 `surveyData[column]`로 데이터 접근

**구현**: 프롬프트에 명시적 지시문 추가

### 9.3 개별 AI 분석 버튼
**결정**: 각 문항마다 별도의 "AI 분석" 버튼 제공
**이유**:
- 사용자가 필요한 문항만 선택적으로 분석 가능
- OpenAI API 비용 절감
- 로딩 시간 단축 (필요한 것만 요청)

**UX**: 접기/펼치기 인터페이스로 결과 표시

### 9.4 JWT 검증 비활성화
**결정**: `verify_jwt = false` 설정
**이유**:
- 프로토타입/데모 단계에서 인증 불필요
- 빠른 테스트 및 개발 가능
- 프로덕션 배포 시 `true`로 변경 필요

**보안 고려사항**: 
- 실제 운영 환경에서는 반드시 인증 활성화
- Rate Limiting 추가 권장
- API 키 보호 필수

---

## 10. 개선 방향

### 10.1 단기 개선사항
- [ ] 에러 처리 강화 (네트워크 실패, 잘못된 파일 형식)
- [ ] 로딩 상태 UX 개선 (진행률 표시)
- [ ] 차트 색상 테마 커스터마이징
- [ ] 모바일 반응형 최적화

### 10.2 중기 개선사항
- [ ] AI 분석 결과 캐싱 (동일 문항 재분석 방지)
- [ ] 여러 문항 일괄 AI 분석 (Batch API)
- [ ] PDF/이미지 형식 내보내기
- [ ] 사용자 정의 문항 유형 추가

### 10.3 장기 개선사항
- [ ] 설문 보고서 자동 생성 (GPT-4o)
- [ ] 크로스탭 분석 (교차 분석)
- [ ] 다국어 지원 (영어, 일본어 등)
- [ ] 실시간 협업 기능

---

## 11. 참고 링크

- **Supabase 프로젝트**: https://supabase.com/dashboard/project/bxmnukwegbimbinalcpp
- **Edge Functions**: https://supabase.com/dashboard/project/bxmnukwegbimbinalcpp/functions
- **OpenAI API 문서**: https://platform.openai.com/docs
- **Recharts 문서**: https://recharts.org/

---

## 변경 이력

| 버전 | 날짜 | 변경 내용 | 작성자 |
|------|------|----------|--------|
| 1.0 | 2025-10-27 | 초기 문서 작성 | AI Assistant |

---

**문서 끝**
