import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { responses } = await req.json();
    
    if (!responses || responses.length === 0) {
      return new Response(
        JSON.stringify({ sentiment: { positive: 0, negative: 0, neutral: 0 } }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    // 각 응답을 감성 분석
    const sentimentResults = await Promise.all(
      responses.map(async (response: string) => {
        const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${LOVABLE_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'google/gemini-2.5-flash',
            messages: [
              {
                role: 'system',
                content: '당신은 텍스트의 감성을 분석하는 전문가입니다. 주어진 텍스트를 읽고 "positive", "negative", "neutral" 중 하나로만 답변하세요.'
              },
              {
                role: 'user',
                content: `다음 텍스트의 감성을 분석하세요. "positive", "negative", "neutral" 중 하나로만 답변하세요:\n\n"${response}"`
              }
            ],
            temperature: 0.3,
            max_tokens: 10
          }),
        });

        if (!aiResponse.ok) {
          console.error('AI 분석 실패:', await aiResponse.text());
          return 'neutral';
        }

        const data = await aiResponse.json();
        const sentiment = data.choices[0].message.content.toLowerCase().trim();
        
        // 응답 정규화
        if (sentiment.includes('positive') || sentiment.includes('긍정')) {
          return 'positive';
        } else if (sentiment.includes('negative') || sentiment.includes('부정')) {
          return 'negative';
        } else {
          return 'neutral';
        }
      })
    );

    // 감성별 카운트
    const sentimentCounts = {
      positive: sentimentResults.filter(s => s === 'positive').length,
      negative: sentimentResults.filter(s => s === 'negative').length,
      neutral: sentimentResults.filter(s => s === 'neutral').length,
    };

    console.log('감성 분석 완료:', sentimentCounts);

    return new Response(
      JSON.stringify({ sentiment: sentimentCounts }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('감성 분석 오류:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : '감성 분석 중 오류가 발생했습니다',
        sentiment: { positive: 0, negative: 0, neutral: 0 }
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
