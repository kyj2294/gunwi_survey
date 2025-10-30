import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Brain, FileText, TrendingUp, Smile, Meh, Frown, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
interface LongTextSummaryProps {
  title: string;
  data: string[];
  total: number;
  averageLength: number;
}
export const LongTextSummary = ({
  title,
  data,
  total,
  averageLength
}: LongTextSummaryProps) => {
  const [sentimentAnalysis, setSentimentAnalysis] = useState<{
    positive: number;
    negative: number;
    neutral: number;
  } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showAllResponses, setShowAllResponses] = useState(false);
  
  const displayedResponses = showAllResponses ? data : data.slice(0, 3);

  useEffect(() => {
    analyzeSentiment();
  }, [data]);

  const analyzeSentiment = async () => {
    if (data.length === 0) return;
    
    setIsAnalyzing(true);
    try {
      const { data: result, error } = await supabase.functions.invoke('analyze-sentiment', {
        body: { responses: data }
      });

      if (error) throw error;
      
      setSentimentAnalysis(result.sentiment);
    } catch (error) {
      console.error('감성 분석 오류:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5" />
          {title}
        </CardTitle>
        <CardDescription>
          총 응답: {total}개
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        
        {/* 감성 분석 결과 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {isAnalyzing ? (
            <div className="col-span-3 flex items-center justify-center p-8">
              <Loader2 className="h-6 w-6 animate-spin mr-2" />
              <span className="text-muted-foreground">감성 분석 중...</span>
            </div>
          ) : sentimentAnalysis ? (
            <>
              <div className="text-center p-4 bg-dashboard-success/10 rounded-lg border border-dashboard-success/30">
                <Smile className="h-8 w-8 mx-auto mb-2 text-dashboard-success" />
                <div className="text-2xl font-bold text-dashboard-success">
                  {sentimentAnalysis.positive}개
                </div>
                <div className="text-sm text-dashboard-success/80">
                  긍정적 ({((sentimentAnalysis.positive / total) * 100).toFixed(1)}%)
                </div>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg border">
                <Meh className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <div className="text-2xl font-bold text-foreground">
                  {sentimentAnalysis.neutral}개
                </div>
                <div className="text-sm text-muted-foreground">
                  중립적 ({((sentimentAnalysis.neutral / total) * 100).toFixed(1)}%)
                </div>
              </div>
              <div className="text-center p-4 bg-dashboard-danger/10 rounded-lg border border-dashboard-danger/30">
                <Frown className="h-8 w-8 mx-auto mb-2 text-dashboard-danger" />
                <div className="text-2xl font-bold text-dashboard-danger">
                  {sentimentAnalysis.negative}개
                </div>
                <div className="text-sm text-dashboard-danger/80">
                  부정적 ({((sentimentAnalysis.negative / total) * 100).toFixed(1)}%)
                </div>
              </div>
            </>
          ) : (
            <div className="col-span-3 text-center p-4 text-muted-foreground">
              감성 분석 결과를 불러올 수 없습니다
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            <h4 className="font-medium">응답 샘플</h4>
            <Badge variant="secondary">{displayedResponses.length}/{total}</Badge>
          </div>
          
          <div className="space-y-3">
            {displayedResponses.map((response, index) => <div key={index} className="p-4 border rounded-lg bg-card">
                <div className="flex items-start gap-2 mb-2">
                  <Badge variant="outline" className="text-xs">응답 {index + 1}</Badge>
                  <Badge variant="secondary" className="text-xs">
                    {response.length}자
                  </Badge>
                </div>
                <p className="text-sm leading-relaxed">
                  {response.length > 200 ? `${response.substring(0, 200)}...` : response}
                </p>
              </div>)}
          </div>
          
          {total > 3 && (
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => setShowAllResponses(!showAllResponses)}
            >
              {showAllResponses ? '간단히 보기' : `전체 응답 보기 (${total - 3}개 더)`}
            </Button>
          )}
        </div>

        <div className="p-4 bg-dashboard-warning/10 rounded-lg border border-dashboard-warning/30">
          <div className="flex items-start gap-3">
            <TrendingUp className="h-5 w-5 text-dashboard-warning mt-0.5" />
            <div>
              <h4 className="font-medium text-foreground mb-1">AI 분석 가능 항목</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• 전체 의견 요약 및 핵심 키워드 추출</li>
                <li>• 긍정/부정/중립 감성 분석</li>
                <li>• 주제별 의견 분류 및 트렌드 분석</li>
                <li>• 개선 제안사항 자동 추출</li>
              </ul>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>;
};