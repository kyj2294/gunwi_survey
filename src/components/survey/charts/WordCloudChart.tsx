import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText } from "lucide-react";

interface WordCloudChartProps {
  title: string;
  data: Array<{
    text: string;
    value: number;
  }>;
  total: number;
  totalWords: number;
  originalData?: string[]; // 원본 응답 데이터 추가
}

export const WordCloudChart = ({ title, data, total, totalWords, originalData }: WordCloudChartProps) => {
  const [showAllResponses, setShowAllResponses] = useState(false);
  const maxValue = Math.max(...data.map(d => d.value));
  
  const displayedResponses = showAllResponses 
    ? (originalData || []) 
    : (originalData || []).slice(0, 5);
  
  const getWordSize = (value: number) => {
    const minSize = 16;
    const maxSize = 48;
    const size = minSize + (value / maxValue) * (maxSize - minSize);
    return Math.round(size);
  };

  const getWordOpacity = (value: number) => {
    const minOpacity = 0.6;
    const maxOpacity = 1;
    return minOpacity + (value / maxValue) * (maxOpacity - minOpacity);
  };

  const getWordColor = (index: number) => {
    const colors = [
      'hsl(var(--chart-1))',
      'hsl(var(--chart-2))',
      'hsl(var(--chart-3))',
      'hsl(var(--chart-4))',
      'hsl(var(--chart-5))',
      'hsl(var(--chart-6))',
    ];
    return colors[index % colors.length];
  };

  // 더 자연스러운 워드클라우드 레이아웃을 위한 스타일 생성
  const getRandomRotation = (index: number) => {
    return 0; // 기울기 없음
  };

  const getRandomPosition = (index: number) => {
    // 시드값을 이용한 의사 랜덤 위치 생성 (일관성 유지)
    const seed = index * 12345;
    const x = (seed * 9301 + 49297) % 233280;
    const y = (seed * 9307 + 49297) % 233280;
    return {
      marginLeft: `${(x / 233280) * 20 - 10}px`,
      marginTop: `${(y / 233280) * 20 - 10}px`,
    };
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>
          총 응답: {total}개 | 고유 키워드: {totalWords}개
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="min-h-96 p-8 bg-gradient-to-br from-muted/20 via-muted/10 to-background rounded-lg flex flex-wrap items-center justify-center gap-2 relative overflow-hidden" data-chart-image="true" data-chart-type="vertical-bar">
          {/* 배경 장식 */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-4 left-4 w-32 h-32 border border-primary/20 rounded-full"></div>
            <div className="absolute bottom-4 right-4 w-24 h-24 border border-primary/20 rounded-full"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-48 border border-primary/10 rounded-full"></div>
          </div>
          
          {/* 워드클라우드 */}
          <div className="relative z-10 flex flex-wrap items-center justify-center gap-1 max-w-full">
            {data.slice(0, 40).map((word, index) => (
              <span
                key={word.text}
                className="inline-block px-3 py-2 rounded-lg transition-all duration-300 hover:scale-110 hover:shadow-lg cursor-default select-none"
                style={{
                  fontSize: `${getWordSize(word.value)}px`,
                  color: getWordColor(index),
                  opacity: getWordOpacity(word.value),
                  fontWeight: word.value > maxValue * 0.6 ? 'bold' : word.value > maxValue * 0.3 ? 'semibold' : 'normal',
                  transform: `rotate(${getRandomRotation(index)}deg)`,
                  textShadow: '0 2px 4px rgba(0,0,0,0.1)',
                  background: `linear-gradient(135deg, ${getWordColor(index)}15, ${getWordColor(index)}05)`,
                  border: `1px solid ${getWordColor(index)}20`,
                  ...getRandomPosition(index),
                }}
                title={`"${word.text}" - ${word.value}회 언급 (${((word.value / total) * 100).toFixed(1)}%)`}
              >
                {word.text}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-6 space-y-4">
          <h4 className="font-medium text-lg">📊 상위 키워드 순위</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.slice(0, 12).map((word, index) => (
              <div 
                key={word.text} 
                className="flex items-center justify-between p-4 bg-gradient-to-r from-muted/40 to-muted/20 rounded-lg border border-muted hover:border-primary/20 transition-all duration-200"
              >
                <div className="flex items-center gap-3">
                  <div 
                    className="w-8 h-8 rounded-full text-white text-sm flex items-center justify-center font-bold shadow-sm"
                    style={{ 
                      background: `linear-gradient(135deg, ${getWordColor(index)}, ${getWordColor(index)}cc)` 
                    }}
                  >
                    {index + 1}
                  </div>
                  <span className="font-medium text-foreground">{word.text}</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold text-foreground">{word.value}회</div>
                  <div className="text-xs text-muted-foreground">
                    {((word.value / total) * 100).toFixed(1)}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 원본 응답 샘플 */}
        {originalData && originalData.length > 0 && (
          <div className="mt-6 space-y-4">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <h4 className="font-medium">응답 샘플</h4>
              <Badge variant="secondary">{displayedResponses.length}/{originalData.length}</Badge>
            </div>
            
            <div className="space-y-3">
              {displayedResponses.map((response, index) => (
                <div key={index} className="p-4 border rounded-lg bg-card">
                  <div className="flex items-start gap-2 mb-2">
                    <Badge variant="outline" className="text-xs">응답 {showAllResponses ? index + 1 : index + 1}</Badge>
                    <Badge variant="secondary" className="text-xs">
                      {response.length}자
                    </Badge>
                  </div>
                  <p className="text-sm leading-relaxed">
                    {response}
                  </p>
                </div>
              ))}
            </div>
            
            {originalData.length > 5 && (
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => setShowAllResponses(!showAllResponses)}
              >
                {showAllResponses ? '간단히 보기' : `전체 응답 보기 (${originalData.length - 5}개 더)`}
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};