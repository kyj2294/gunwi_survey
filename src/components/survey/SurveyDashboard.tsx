import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, FileText, BarChart3, MessageSquare, HelpCircle, Target, CheckSquare, Type } from "lucide-react";
import { QuestionType, getQuestionStats } from "./QuestionAnalyzer";
import { SingleChoiceChart } from "./charts/SingleChoiceChart";
import { MultipleChoiceChart } from "./charts/MultipleChoiceChart";
import { ScaleChart } from "./charts/ScaleChart";
import { WordCloudChart } from "./charts/WordCloudChart";
import { LongTextSummary } from "./charts/LongTextSummary";

interface SurveyDashboardProps {
  questions: QuestionType[];
  totalResponses: number;
}

export const SurveyDashboard = ({ questions, totalResponses }: SurveyDashboardProps) => {
  const questionTypeStats = {
    'single-choice': questions.filter(q => q.type === 'single-choice').length,
    'multiple-choice': questions.filter(q => q.type === 'multiple-choice').length,
    'scale': questions.filter(q => q.type === 'scale').length,
    'short-text': questions.filter(q => q.type === 'short-text').length,
    'long-text': questions.filter(q => q.type === 'long-text').length,
  };

  // 문항 유형별 아이콘
  const getQuestionTypeIcon = (type: QuestionType['type']) => {
    switch (type) {
      case 'single-choice':
        return <Target className="h-4 w-4 text-blue-500" />;
      case 'multiple-choice':
        return <CheckSquare className="h-4 w-4 text-green-500" />;
      case 'scale':
        return <BarChart3 className="h-4 w-4 text-purple-500" />;
      case 'short-text':
        return <Type className="h-4 w-4 text-orange-500" />;
      case 'long-text':
        return <FileText className="h-4 w-4 text-red-500" />;
      default:
        return <HelpCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  // 문항 유형 라벨
  const getQuestionTypeLabel = (type: QuestionType['type']) => {
    switch (type) {
      case 'single-choice':
        return '단일선택';
      case 'multiple-choice':
        return '다중선택';
      case 'scale':
        return '척도형';
      case 'short-text':
        return '단답형';
      case 'long-text':
        return '장문형';
      default:
        return '미분류';
    }
  };

  const renderChart = (question: QuestionType) => {
    const stats = getQuestionStats(question) as any;

    switch (question.type) {
      case 'single-choice':
        return (
          <SingleChoiceChart
            title={question.label}
            data={stats.distribution || []}
            total={stats.total || 0}
          />
        );
      case 'multiple-choice':
        return (
          <MultipleChoiceChart
            title={question.label}
            data={stats.distribution || []}
            total={stats.total || 0}
          />
        );
      case 'scale':
        return (
          <ScaleChart
            title={question.label}
            data={stats.distribution || []}
            total={stats.total || 0}
            average={stats.average || '0'}
          />
        );
      case 'short-text':
        return (
          <WordCloudChart
            title={question.label}
            data={stats.topWords || []}
            total={stats.total || 0}
            totalWords={stats.totalWords || 0}
          />
        );
      case 'long-text':
        return (
          <LongTextSummary
            title={question.label}
            data={question.data}
            total={stats.total || 0}
            averageLength={stats.averageLength || 0}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-8">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-dashboard-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">총 참여자</CardTitle>
            <Users className="h-4 w-4 text-dashboard-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-dashboard-accent">{totalResponses}</div>
            <p className="text-xs text-muted-foreground">명</p>
          </CardContent>
        </Card>

        <Card className="bg-dashboard-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">총 문항 수</CardTitle>
            <FileText className="h-4 w-4 text-dashboard-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-dashboard-success">{questions.length}</div>
            <p className="text-xs text-muted-foreground">개 문항</p>
          </CardContent>
        </Card>

        <Card className="bg-dashboard-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">객관식 문항</CardTitle>
            <BarChart3 className="h-4 w-4 text-dashboard-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-dashboard-warning">
              {questionTypeStats['single-choice'] + questionTypeStats['multiple-choice'] + questionTypeStats['scale']}
            </div>
            <p className="text-xs text-muted-foreground">개 문항</p>
          </CardContent>
        </Card>

        <Card className="bg-dashboard-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">주관식 문항</CardTitle>
            <MessageSquare className="h-4 w-4 text-dashboard-danger" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-dashboard-danger">
              {questionTypeStats['short-text'] + questionTypeStats['long-text']}
            </div>
            <p className="text-xs text-muted-foreground">개 문항</p>
          </CardContent>
        </Card>
      </div>

      {/* Question Analysis Charts */}
      <div className="space-y-8">
        {questions.map((question, index) => (
          <Card key={`${question.column}-${index}`} className="w-full">
            <CardHeader className="space-y-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-medium">
                  {question.label}
                </CardTitle>
                <div className="flex items-center gap-2">
                  {getQuestionTypeIcon(question.type)}
                  <Badge 
                    variant={question.isObjective ? "default" : "secondary"}
                    className="text-xs"
                  >
                    {question.isObjective ? "객관식" : "주관식"}
                  </Badge>
                  <Badge 
                    variant="outline" 
                    className="text-xs"
                  >
                    {getQuestionTypeLabel(question.type)}
                  </Badge>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <HelpCircle className="h-4 w-4" />
                <span>{question.classificationReason}</span>
                <Badge variant="outline" className="text-xs ml-auto">
                  신뢰도 {Math.round(question.confidence * 100)}%
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {renderChart(question)}
            </CardContent>
          </Card>
        ))}
      </div>

      {questions.length === 0 && (
        <Card>
          <CardContent className="flex items-center justify-center h-64">
            <div className="text-center space-y-2">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto" />
              <h3 className="text-lg font-medium text-muted-foreground">
                분석할 데이터가 없습니다
              </h3>
              <p className="text-sm text-muted-foreground">
                설문 데이터를 업로드하여 분석을 시작하세요
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};