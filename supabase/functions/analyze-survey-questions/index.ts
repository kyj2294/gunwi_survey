import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const lovableApiKey = Deno.env.get('LOVABLE_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface AnalysisRequest {
  columns: Array<{
    column: string;
    sampleData: any[];
    uniqueCount: number;
    avgLength: number;
  }>;
}

interface AnalysisResult {
  column: string;
  type: 'single-choice' | 'multiple-choice' | 'scale' | 'short-text' | 'long-text';
  reason: string;
  confidence: number;
  isObjective: boolean;
}

// 간단한 폴백 분류 로직 (AI 실패 시 사용)
function classifyColumnsFallback(columns: AnalysisRequest['columns']): AnalysisResult[] {
  return columns.map((col) => {
    const samples = (col.sampleData || []).map((v) => String(v ?? '').trim()).filter(Boolean);
    const textJoined = samples.join(' ');
    const delimiters = [',', ';', '/', '|', '·', 'ㆍ', '‧', '、', '\n', ' 및 ', ' 그리고 '];
    const hasDelimiter = samples.some((s) => delimiters.some((d) => s.includes(d)));
    const numericSamples = samples.map((s) => Number(s)).filter((n) => !isNaN(n) && isFinite(n));
    const numericRatio = samples.length > 0 ? numericSamples.length / samples.length : 0;

    const colLower = col.column.toLowerCase();
    const isScaleKeyword = /점|척도|평점|만족|추천|점수/i.test(col.column);

    // scale (척도형) 판단: 숫자 위주 + 키워드 또는 값 범위가 1~5/1~7/1~10에 주로 위치
    let isScale = false;
    if (numericRatio >= 0.6 || isScaleKeyword) {
      const min = Math.min(...numericSamples, 99999);
      const max = Math.max(...numericSamples, -99999);
      if (min >= 0 && max <= 10) {
        isScale = true;
      }
    }

    if (isScale) {
      return {
        column: col.column,
        type: 'single-choice', // 단일선택으로 들어오되 척도 의도
        reason: '숫자 위주의 응답과 척도/점수 관련 키워드로 보아 척도형(5·7·10점) 의도',
        confidence: 0.85,
        isObjective: true,
      };
    }

    if (hasDelimiter) {
      return {
        column: col.column,
        type: 'multiple-choice',
        reason: '응답에 구분자(,;/|·/및/그리고/줄바꿈)가 다수 포함되어 복수선택으로 판단',
        confidence: 0.85,
        isObjective: true,
      };
    }

    // 단일선택 vs 단답/장문: 고유값이 적고 평균 글자수 짧으면 단일선택
    if (col.uniqueCount <= 10 && col.avgLength <= 12) {
      return {
        column: col.column,
        type: 'single-choice',
        reason: '고유값이 적고 응답 길이가 짧아 객관식 단일선택으로 판단',
        confidence: 0.8,
        isObjective: true,
      };
    }

    // 평균 길이가 긴 경우 장문
    if (col.avgLength >= 50) {
      return {
        column: col.column,
        type: 'long-text',
        reason: '응답 평균 글자수가 길어 장문형으로 판단',
        confidence: 0.8,
        isObjective: false,
      };
    }

    // 그 외 단답
    return {
      column: col.column,
      type: 'short-text',
      reason: '고유값이 많고 응답 길이가 짧아 단답형으로 판단',
      confidence: 0.75,
      isObjective: false,
    };
  });
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  if (!lovableApiKey) {
    console.warn('LOVABLE_API_KEY not found. Proceeding with fallback classification.');
  }

  try {
    const { columns }: AnalysisRequest = await req.json();
    console.log('Analyzing columns:', columns.map(c => c.column));

    if (!columns || columns.length === 0) {
      return new Response(JSON.stringify({ error: 'No columns provided' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // LOVABLE_API_KEY가 없으면 즉시 폴백 분류 사용
    if (!lovableApiKey) {
      const results = classifyColumnsFallback(columns);
      return new Response(JSON.stringify({ results }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const prompt = `설문조사 데이터의 컬럼들을 분석해서 각 문항의 유형을 분류해주세요.

분류 기준:
- single-choice: 객관식 단일선택 (예: 성별, 학년, 만족도 등급)
- multiple-choice: 객관식 복수선택 (구분자: ,;/｜· 등이 포함된 응답)  
- scale: 척도형/리커트 (1-5점, 1-7점 등 연속적 숫자)
- short-text: 주관식 단답 (짧은 텍스트, 고유값 많음)
- long-text: 주관식 서술형 (긴 텍스트, 평균 50자 이상)

한국어 설문 특성을 고려하여 다음 키워드들도 참고하세요:
- "중복선택", "복수응답", "다중선택" → multiple-choice
- "점수", "평점", "만족도" → scale  
- "의견", "생각", "이유", "설명" → long-text

분석할 컬럼 정보:
${columns.map(col => `
컬럼명: ${col.column}
샘플 데이터: ${col.sampleData.slice(0, 10).join(', ')}
고유값 개수: ${col.uniqueCount}
평균 글자수: ${col.avgLength}
`).join('\n')}

**중요: 응답의 "column" 필드에는 위에 제공된 정확한 컬럼명을 그대로 사용해야 합니다. 번호나 특수문자를 포함하여 완전히 동일하게 반환하세요.**

각 컬럼에 대해 정확히 다음 JSON 형식으로 응답해주세요:
{
  "results": [
    {
      "column": "제공된 정확한 컬럼명을 그대로 복사",
      "type": "분류타입",  
      "reason": "분류 이유",
      "confidence": 0.8,
      "isObjective": true
    }
  ]
}

confidence는 0.0-1.0 사이의 값으로, isObjective는 객관식(single-choice, multiple-choice, scale)일 때 true입니다.`;

    console.log('Sending request to Lovable AI...');
    
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${lovableApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { 
            role: 'system', 
            content: '당신은 설문조사 데이터 분석 전문가입니다. 컬럼명과 데이터를 분석해서 문항 유형을 정확히 분류해주세요. 응답은 반드시 다음과 같은 JSON 형식으로만 반환하세요: {"results":[{"column":"컬럼명","type":"분류타입","reason":"이유","confidence":0.8,"isObjective":true}]}' 
          },
          { role: 'user', content: prompt }
        ],
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Lovable AI error:', response.status, errorText);
      
      // 429 또는 402 에러 시 폴백 사용
      if (response.status === 429 || response.status === 402) {
        console.warn('Rate limit or payment error. Using fallback classification.');
        const results = classifyColumnsFallback(columns);
        return new Response(JSON.stringify({ results }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      
      throw new Error(`Lovable AI error: ${response.status}`);
    }

    const data = await response.json();
    console.log('Lovable AI response received');
    
    const aiAnalysis = data.choices[0].message.content;
    console.log('AI Analysis (first 500 chars):', aiAnalysis.substring(0, 500));

    // JSON 추출 및 파싱
    let results: AnalysisResult[];
    try {
      // 마크다운 코드 블록 제거
      let jsonStr = aiAnalysis.trim();
      if (jsonStr.startsWith('```json')) {
        jsonStr = jsonStr.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (jsonStr.startsWith('```')) {
        jsonStr = jsonStr.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }
      
      const parsed = JSON.parse(jsonStr);
      
      // response_format으로 받은 객체에서 results 배열 추출
      if (parsed.results && Array.isArray(parsed.results)) {
        results = parsed.results;
      } else {
        console.error('Invalid response structure. Expected { results: [...] }');
        throw new Error('Invalid response structure from AI');
      }
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError);
      console.error('Raw response:', aiAnalysis);
      // AI 파싱 실패 시 폴백 사용
      console.warn('Using fallback classification due to parsing error');
      results = classifyColumnsFallback(columns);
    }

    // 결과 검증
    if (!Array.isArray(results) || results.length !== columns.length) {
      console.error('Invalid results format or length mismatch');
      throw new Error('Invalid analysis results');
    }

    console.log('Analysis completed successfully');
    return new Response(JSON.stringify({ results }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in analyze-survey-questions function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    return new Response(JSON.stringify({ 
      error: errorMessage
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});