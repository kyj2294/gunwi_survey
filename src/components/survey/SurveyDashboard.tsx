import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Users, FileText, BarChart3, MessageSquare, HelpCircle, Target, CheckSquare, Type, Brain, ChevronDown, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { QuestionType, getQuestionStats } from "./QuestionAnalyzer";
import { SingleChoiceChart } from "./charts/SingleChoiceChart";
import { MultipleChoiceChart } from "./charts/MultipleChoiceChart";
import { ScaleChart } from "./charts/ScaleChart";
import { WordCloudChart } from "./charts/WordCloudChart";
import { LongTextSummary } from "./charts/LongTextSummary";
import { ReportExporter } from "./ReportExporter";

interface SurveyDashboardProps {
  questions: QuestionType[];
  totalResponses: number;
  fileName: string;
}

export const SurveyDashboard = ({ questions, totalResponses, fileName }: SurveyDashboardProps) => {
  const [aiAnalysis, setAiAnalysis] = useState<{[key: string]: string}>({});
  const [loadingAnalysis, setLoadingAnalysis] = useState<{[key: string]: boolean}>({});
  const [openAnalysis, setOpenAnalysis] = useState<{[key: string]: boolean}>({});
  const [typeOverrides, setTypeOverrides] = useState<{[key: string]: QuestionType['type']}>({});
  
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

  const handleAiAnalysis = async (question: QuestionType, index: number) => {
    const key = `${question.column}-${index}`;
    
    setLoadingAnalysis(prev => ({ ...prev, [key]: true }));
    setOpenAnalysis(prev => ({ ...prev, [key]: true })); // 자동으로 펼치기
    
    try {
      const stats = getQuestionStats(question);
      
      const { data, error } = await supabase.functions.invoke('analyze-question', {
        body: {
          question,
          questionData: question.data,
          stats
        }
      });

      if (error) {
        console.error('AI 분석 오류:', error);
        setAiAnalysis(prev => ({ 
          ...prev, 
          [key]: 'AI 분석 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.' 
        }));
        return;
      }

      setAiAnalysis(prev => ({ ...prev, [key]: data.analysis }));
      
    } catch (error) {
      console.error('AI 분석 오류:', error);
      setAiAnalysis(prev => ({ 
        ...prev, 
        [key]: 'AI 분석 중 오류가 발생했습니다. 네트워크 연결을 확인하고 다시 시도해주세요.' 
      }));
    } finally {
      setLoadingAnalysis(prev => ({ ...prev, [key]: false }));
    }
  };
  
  // 텍스트 문항(long-text, short-text)은 자동으로 AI 분석 시작 (수동 변경 포함)
  useEffect(() => {
    questions.forEach((question, index) => {
      const key = `${question.column}-${index}`;
      const effectiveType = typeOverrides[key] || question.type;
      if ((effectiveType === 'long-text' || effectiveType === 'short-text') && question.data.length > 0) {
        if (!aiAnalysis[key] && !loadingAnalysis[key]) {
          handleAiAnalysis({ ...question, type: effectiveType, isObjective: ['single-choice','multiple-choice','scale'].includes(effectiveType) }, index);
        }
      }
    });
  }, [questions, typeOverrides]);

  const renderChart = (question: QuestionType, typeOverride?: QuestionType['type']) => {
    const effectiveType = typeOverride || question.type;
    const q: QuestionType = typeOverride
      ? { ...question, type: effectiveType, isObjective: ['single-choice','multiple-choice','scale'].includes(effectiveType) }
      : question;

    const stats = getQuestionStats(q) as any;

    switch (q.type) {
      case 'single-choice':
        return (
          <SingleChoiceChart
            title={q.label}
            data={stats.distribution || []}
            total={stats.total || 0}
          />
        );
      case 'multiple-choice':
        return (
          <MultipleChoiceChart
            title={q.label}
            data={stats.distribution || []}
            total={stats.total || 0}
          />
        );
      case 'scale':
        return (
          <ScaleChart
            title={q.label}
            data={stats.distribution || []}
            total={stats.total || 0}
            average={stats.average || '0'}
          />
        );
      case 'short-text':
        return (
          <WordCloudChart
            title={q.label}
            data={stats.topWords || []}
            total={stats.total || 0}
            totalWords={stats.totalWords || 0}
            originalData={q.data}
          />
        );
      case 'long-text':
        return (
          <LongTextSummary
            title={q.label}
            data={q.data}
            total={stats.total || 0}
            averageLength={stats.averageLength || 0}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-[1024px] mx-auto space-y-8">
      {/* Report Export Button */}
      <div className="flex justify-end">
        <ReportExporter questions={questions} totalResponses={totalResponses} fileName={fileName} aiAnalysis={aiAnalysis} />
      </div>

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
                <CardTitle className="text-lg font-medium max-w-[400px]">
                  {index + 1}. {question.label}
                </CardTitle>
                <div className="flex items-center gap-2">
                  {getQuestionTypeIcon(typeOverrides[`${question.column}-${index}`] || question.type)}
                  <Badge 
                    variant={['single-choice','multiple-choice','scale'].includes((typeOverrides[`${question.column}-${index}`] || question.type)) ? "default" : "secondary"}
                    className="text-xs"
                  >
                    {['single-choice','multiple-choice','scale'].includes((typeOverrides[`${question.column}-${index}`] || question.type)) ? "객관식" : "주관식"}
                  </Badge>
                  <Badge 
                    variant="outline" 
                    className="text-xs"
                  >
                    {getQuestionTypeLabel(typeOverrides[`${question.column}-${index}`] || question.type)}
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
            <CardContent className="space-y-4">
              <div data-chart-container={`chart-${index}`}>
                {renderChart(question, typeOverrides[`${question.column}-${index}`])}
              </div>
              
              {/* 단일선택 척도형 평균값 표시 */}
              {(typeOverrides[`${question.column}-${index}`] || question.type) === 'single-choice' && (() => {
                const effectiveQuestion = typeOverrides[`${question.column}-${index}`] 
                  ? { ...question, type: typeOverrides[`${question.column}-${index}`] as QuestionType['type'] }
                  : question;
                const stats = getQuestionStats(effectiveQuestion) as any;
                const isScaleIntent = question.classificationReason && 
                  (question.classificationReason.includes('척도') || 
                   question.classificationReason.includes('점수'));
                
                return isScaleIntent && stats.average ? (
                  <div className="flex items-center justify-center p-4 bg-muted rounded-md">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground mb-1">전체 평균</p>
                      <p className="text-3xl font-bold text-primary">{stats.average}</p>
                      <p className="text-xs text-muted-foreground mt-1">/ {Math.max(...question.data.filter(v => !isNaN(Number(v))).map(v => Number(v)))}</p>
                    </div>
                  </div>
                ) : null;
              })()}
              
              {/* 문항 유형 수정 버튼 */}
              {(() => {
                const key = `${question.column}-${index}`;
                const override = typeOverrides[key];
                const effectiveType = override || question.type;
                return (
                  <div className="flex flex-wrap items-center gap-2 py-3 border-t">
                    <span className="text-xs text-muted-foreground">문항 유형 수정:</span>
                    <Button
                      variant={effectiveType === 'short-text' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setTypeOverrides(prev => ({ ...prev, [key]: 'short-text' }))}
                      className="h-7"
                    >
                      주관식 단답형
                    </Button>
                    <Button
                      variant={effectiveType === 'long-text' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setTypeOverrides(prev => ({ ...prev, [key]: 'long-text' }))}
                      className="h-7"
                    >
                      주관식 장문형
                    </Button>
                    {override && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setTypeOverrides(prev => { const n = { ...prev }; delete n[key]; return n; })}
                        className="h-7"
                      >
                        원래대로
                      </Button>
                    )}
                  </div>
                );
              })()}
              
              {/* AI 분석 섹션 */}
              <div className="border-t pt-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Brain className="h-4 w-4 text-primary" />
                    <span className="text-base font-medium">AI 분석</span>
                  </div>
                  {/* 텍스트 문항이 아닌 경우에만 버튼 표시 */}
                  {(typeOverrides[`${question.column}-${index}`] || question.type) !== 'long-text' && (typeOverrides[`${question.column}-${index}`] || question.type) !== 'short-text' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleAiAnalysis(question, index)}
                      disabled={loadingAnalysis[`${question.column}-${index}`]}
                      className="h-8"
                    >
                      {loadingAnalysis[`${question.column}-${index}`] ? (
                        <>
                          <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                          분석 중...
                        </>
                      ) : (
                        <>
                          <Brain className="h-3 w-3 mr-1" />
                          분석하기
                        </>
                      )}
                    </Button>
                  )}
                </div>
                
                {loadingAnalysis[`${question.column}-${index}`] && (
                  <div className="flex items-center gap-2 p-3 bg-muted rounded-md">
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    <span className="text-base text-muted-foreground">AI가 응답을 분석하고 있습니다...</span>
                  </div>
                )}
                
                {aiAnalysis[`${question.column}-${index}`] && (
                  <Collapsible 
                    open={openAnalysis[`${question.column}-${index}`]} 
                    onOpenChange={(open) => setOpenAnalysis(prev => ({ ...prev, [`${question.column}-${index}`]: open }))}
                  >
                    <CollapsibleTrigger asChild>
                      <Button variant="ghost" size="sm" className="w-full justify-between h-8 text-sm">
                        AI 분석 결과 {openAnalysis[`${question.column}-${index}`] ? '숨기기' : '보기'}
                        <ChevronDown className={`h-3 w-3 transition-transform ${openAnalysis[`${question.column}-${index}`] ? 'rotate-180' : ''}`} />
                      </Button>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <div className="mt-2 p-3 bg-muted rounded-md">
                        <p className="text-base text-muted-foreground leading-relaxed whitespace-pre-wrap">
                          {aiAnalysis[`${question.column}-${index}`]}
                        </p>
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                )}
              </div>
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