import { useRef } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Copy } from "lucide-react";
import { downloadChartAsImage, copyChartToClipboard } from "@/lib/chartExport";

interface ScaleChartProps {
  title: string;
  data: Array<{
    name: string;
    value: number;
    percentage: string;
  }>;
  total: number;
  average: string;
}

export const ScaleChart = ({ title, data, total, average }: ScaleChartProps) => {
  const chartRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    await downloadChartAsImage(chartRef, `${title}-차트.png`);
  };

  const handleCopy = async () => {
    await copyChartToClipboard(chartRef);
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-dashboard-card p-3 border rounded-lg shadow-lg">
          <p className="font-medium">{data.payload.name}점</p>
          <p className="text-sm text-muted-foreground">
            {data.value}명 ({data.payload.percentage}%)
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>{title}</CardTitle>
            <CardDescription>
              총 응답자: {total}명 | 평균 점수: {average}점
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
      <CardContent ref={chartRef}>
        <div className="h-80 mb-6">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" fill="hsl(var(--chart-3))" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center p-4 bg-muted/30 rounded-lg">
            <div className="text-2xl font-bold text-dashboard-accent">{average}</div>
            <div className="text-sm text-muted-foreground">평균 점수</div>
          </div>
          <div className="text-center p-4 bg-muted/30 rounded-lg">
            <div className="text-2xl font-bold text-dashboard-success">{total}</div>
            <div className="text-sm text-muted-foreground">총 응답</div>
          </div>
          <div className="text-center p-4 bg-muted/30 rounded-lg">
            <div className="text-2xl font-bold text-dashboard-warning">
              {Math.max(...data.map(d => Number(d.name)))}
            </div>
            <div className="text-sm text-muted-foreground">최고 점수</div>
          </div>
          <div className="text-center p-4 bg-muted/30 rounded-lg">
            <div className="text-2xl font-bold text-dashboard-danger">
              {Math.min(...data.map(d => Number(d.name)))}
            </div>
            <div className="text-sm text-muted-foreground">최저 점수</div>
          </div>
        </div>

        <div className="space-y-2">
          <h4 className="font-medium">점수별 분포</h4>
          <div className="space-y-2">
            {data.map((item) => (
              <div key={item.name} className="flex items-center gap-4">
                <span className="w-8 text-center font-medium">{item.name}점</span>
                <div className="flex-1 bg-muted/30 rounded-full h-2 relative">
                  <div 
                    className="bg-chart-3 h-2 rounded-full" 
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
                <span className="text-sm text-muted-foreground w-16 text-right">
                  {item.value}명 ({item.percentage}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};