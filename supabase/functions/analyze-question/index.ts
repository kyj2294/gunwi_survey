import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (!openAIApiKey) {
      console.error('OpenAI API key not found');
      return new Response(
        JSON.stringify({ error: 'OpenAI API key not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { question, questionData, stats } = await req.json();
    console.log('Analyzing question:', question.label);

    // 문항 유형별 분석 프롬프트 생성
    const generatePrompt = (question: any, stats: any) => {
      const baseInfo = `문항: "${question.label}"
유형: ${question.type}
총 응답 수: ${stats.total || questionData.length}명

`;

      switch (question.type) {
        case 'single-choice':
          const distribution = stats.distribution || [];
          const topChoices = distribution.slice(0, 3).map((item: any) => `${item.label}: ${item.count}명 (${item.percentage}%)`).join(', ');
          return baseInfo + `선택 분포: ${topChoices}

이 단일선택 문항의 응답 패턴을 분석해주세요. 주요 선호도, 분포의 특징, 의미 있는 인사이트를 200-400자로 설명해주세요.`;

        case 'multiple-choice':
          const multiDistribution = stats.distribution || [];
          const topMultiChoices = multiDistribution.slice(0, 3).map((item: any) => `${item.label}: ${item.count}명`).join(', ');
          return baseInfo + `선택 분포: ${topMultiChoices}

이 다중선택 문항의 응답 패턴을 분석해주세요. 주요 선택 조합, 선호 경향, 특징적인 패턴을 200-400자로 설명해주세요.`;

        case 'scale':
          return baseInfo + `평균: ${stats.average || '알 수 없음'}
분포: ${stats.distribution?.map((item: any) => `${item.label}점: ${item.count}명`).join(', ') || '알 수 없음'}

이 척도형 문항의 응답 분포를 분석해주세요. 만족도 수준, 분포의 특성, 개선 방향을 200-400자로 설명해주세요.`;

        case 'short-text':
          const topWords = stats.topWords?.slice(0, 5).map((word: any) => word.text).join(', ') || '';
          return baseInfo + `주요 키워드: ${topWords}
총 단어 수: ${stats.totalWords || 0}개

이 단답형 문항의 응답을 분석해주세요. 주요 키워드의 의미, 응답 경향, 특징적인 패턴을 200-400자로 설명해주세요.`;

        case 'long-text':
          const sampleResponses = questionData
            .slice(0, 3)
            .filter((response: any) => {
              if (!response) return false;
              const str = String(response);
              return str.trim().length > 0;
            })
            .map((response: any) => String(response).trim())
            .join(' / ');
          return baseInfo + `평균 응답 길이: ${stats.averageLength || 0}자
응답 예시: ${sampleResponses}

이 장문형 문항의 응답을 분석해주세요. 주요 의견의 흐름, 감정적 톤, 핵심 주제를 200-400자로 설명해주세요.`;

        default:
          return baseInfo + '이 문항의 응답 데이터를 분석해주세요. 주요 특징과 인사이트를 200-400자로 설명해주세요.';
      }
    };

    const prompt = generatePrompt(question, stats);

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: '당신은 설문 조사 데이터 분석 전문가입니다. 주어진 문항 데이터를 분석하여 명확하고 실용적인 인사이트를 제공해주세요. 응답은 한국어로 하되, 200-400자 정도의 적절한 길이로 작성해주세요.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 300,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API error:', response.status, errorText);
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    const analysis = data.choices[0].message.content;

    console.log('Analysis completed for question:', question.label);

    return new Response(
      JSON.stringify({ analysis }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in analyze-question function:', error);
    return new Response(
      JSON.stringify({ 
        error: 'AI 분석 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
        details: error instanceof Error ? error.message : String(error)
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});