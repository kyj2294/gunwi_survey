import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface WordCloudChartProps {
  title: string;
  data: Array<{
    text: string;
    value: number;
  }>;
  total: number;
  totalWords: number;
}

export const WordCloudChart = ({ title, data, total, totalWords }: WordCloudChartProps) => {
  const maxValue = Math.max(...data.map(d => d.value));
  
  const getWordSize = (value: number) => {
    const minSize = 14;
    const maxSize = 32;
    const size = minSize + (value / maxValue) * (maxSize - minSize);
    return Math.round(size);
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

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>
          총 응답: {total}개 | 고유 키워드: {totalWords}개
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="min-h-80 p-6 bg-muted/20 rounded-lg flex flex-wrap items-center justify-center gap-3">
          {data.slice(0, 30).map((word, index) => (
            <span
              key={word.text}
              className="inline-block px-2 py-1 rounded transition-all duration-200 hover:scale-110 cursor-default"
              style={{
                fontSize: `${getWordSize(word.value)}px`,
                color: getWordColor(index),
                fontWeight: word.value > maxValue * 0.7 ? 'bold' : 'normal',
              }}
              title={`"${word.text}" - ${word.value}회 언급`}
            >
              {word.text}
            </span>
          ))}
        </div>

        <div className="mt-6 space-y-4">
          <h4 className="font-medium">상위 키워드 순위</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.slice(0, 10).map((word, index) => (
              <div key={word.text} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-medium">
                    {index + 1}
                  </span>
                  <span className="font-medium">{word.text}</span>
                </div>
                <span className="text-sm text-muted-foreground">{word.value}회</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};