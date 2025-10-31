import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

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
        <CardTitle>{title}</CardTitle>
        <CardDescription>
          총 응답자: {total}명 | 평균 점수: {average}점
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-80 mb-6" data-chart-image="true" data-chart-type="vertical-bar">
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

        {/* 평균 점수 강조 표시 */}
        <div className="mb-8 p-6 bg-primary/5 rounded-xl border-2 border-primary/20">
          <div className="flex items-center justify-center gap-6">
            <div className="text-center">
              <div className="text-sm font-medium text-muted-foreground mb-2">평균 점수</div>
              <div className="text-6xl font-bold text-primary">{average}</div>
              <div className="text-sm text-muted-foreground mt-2">
                / {Math.max(...data.map(d => Number(d.name)))}점
              </div>
            </div>
            <div className="h-20 w-px bg-border"></div>
            <div className="grid grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-sm text-muted-foreground mb-1">총 응답</div>
                <div className="text-2xl font-bold text-foreground">{total}명</div>
              </div>
              <div className="text-center">
                <div className="text-sm text-muted-foreground mb-1">최고점</div>
                <div className="text-2xl font-bold text-dashboard-success">
                  {Math.max(...data.map(d => Number(d.name)))}점
                </div>
              </div>
              <div className="text-center">
                <div className="text-sm text-muted-foreground mb-1">최저점</div>
                <div className="text-2xl font-bold text-dashboard-danger">
                  {Math.min(...data.map(d => Number(d.name)))}점
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <h4 className="font-medium text-lg">상세 결과</h4>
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
                <span className="text-sm text-muted-foreground w-24 text-right">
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