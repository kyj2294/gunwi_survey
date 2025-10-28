import { useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Brain, FileText, TrendingUp, Download, Copy } from "lucide-react";
import { downloadChartAsImage, copyChartToClipboard } from "@/lib/chartExport";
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
  const chartRef = useRef<HTMLDivElement>(null);
  const sampleResponses = data.slice(0, 3);

  const handleDownload = async () => {
    await downloadChartAsImage(chartRef, `${title}-텍스트요약.png`);
  };

  const handleCopy = async () => {
    await copyChartToClipboard(chartRef);
  };

  return <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              {title}
            </CardTitle>
            <CardDescription>
              총 응답: {total}개 | 평균 길이: {averageLength}자
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleDownload}>
              <Download className="h-4 w-4 mr-2" />
              다운로드
            </Button>
            <Button variant="outline" size="sm" onClick={handleCopy}>
              <Copy className="h-4 w-4 mr-2" />
              복사
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent ref={chartRef} className="space-y-6">
        

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-muted/30 rounded-lg">
            <div className="text-2xl font-bold text-dashboard-accent">{total}</div>
            <div className="text-sm text-muted-foreground">총 응답 수</div>
          </div>
          <div className="text-center p-4 bg-muted/30 rounded-lg">
            <div className="text-2xl font-bold text-dashboard-success">{averageLength}</div>
            <div className="text-sm text-muted-foreground">평균 글자 수</div>
          </div>
          <div className="text-center p-4 bg-muted/30 rounded-lg">
            <div className="text-2xl font-bold text-dashboard-warning">
              {Math.max(...data.map(d => d.length))}
            </div>
            <div className="text-sm text-muted-foreground">최대 글자 수</div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            <h4 className="font-medium">응답 샘플</h4>
            <Badge variant="secondary">{sampleResponses.length}/{total}</Badge>
          </div>
          
          <div className="space-y-3">
            {sampleResponses.map((response, index) => <div key={index} className="p-4 border rounded-lg bg-card">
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
          
          {total > 3 && <Button variant="outline" className="w-full">
              전체 응답 보기 ({total - 3}개 더)
            </Button>}
        </div>

        <div className="p-4 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800">
          <div className="flex items-start gap-3">
            <TrendingUp className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5" />
            <div>
              <h4 className="font-medium text-amber-800 dark:text-amber-200 mb-1">AI 분석 가능 항목</h4>
              <ul className="text-sm text-amber-700 dark:text-amber-300 space-y-1">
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