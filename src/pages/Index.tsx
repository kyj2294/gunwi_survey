import { useState } from "react";
import { FileUpload } from "@/components/survey/FileUpload";
import { GovernmentSurveyUpload } from "@/components/survey/GovernmentSurveyUpload";
import { SurveyDashboard } from "@/components/survey/SurveyDashboard";
import { analyzeQuestions, QuestionType } from "@/components/survey/QuestionAnalyzer";
import { BarChart3, Brain, FileText, TrendingUp, Loader2, Building2, FileSpreadsheet } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type UploadType = "government" | "google" | null;

const Index = () => {
  const [surveyData, setSurveyData] = useState<any[]>([]);
  const [fileName, setFileName] = useState<string>("");
  const [questions, setQuestions] = useState<QuestionType[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [uploadType, setUploadType] = useState<UploadType>(null);

  const handleFileUpload = async (data: any[], uploadedFileName: string) => {
    setSurveyData(data);
    setFileName(uploadedFileName);
    setQuestions([]); // 분석 시작 전 초기화
    setIsAnalyzing(true); // 분석 시작
    
    try {
      const analyzedQuestions = await analyzeQuestions(data);
      setQuestions(analyzedQuestions);
    } catch (error) {
      console.error('문항 분석 중 오류:', error);
      // 오류 발생 시에도 빈 배열로 설정하여 UI가 정상 작동하도록 함
      setQuestions([]);
    } finally {
      setIsAnalyzing(false); // 분석 완료
    }
  };

  const handleGovernmentUpload = (analyzedQuestions: QuestionType[], uploadedFileName: string, totalResponses: number) => {
    setQuestions(analyzedQuestions);
    setFileName(uploadedFileName);
    setSurveyData(Array(totalResponses).fill({})); // 총 응답자 수만 저장
    setIsAnalyzing(false);
  };

  const resetUpload = () => {
    setSurveyData([]);
    setFileName("");
    setQuestions([]);
    setIsAnalyzing(false);
    setUploadType(null);
  };

  return (
    <div className="min-h-screen bg-dashboard-bg">
      {/* Header */}
      <header className="bg-dashboard-card border-b shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <BarChart3 className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground">설문 분석 솔루션</h1>
                <p className="text-muted-foreground">AI 기반 설문 결과 자동 분석 및 시각화</p>
              </div>
            </div>
            {surveyData.length > 0 && (
              <Button variant="outline" onClick={resetUpload}>
                새 설문 업로드
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {surveyData.length === 0 ? (
          <div className="max-w-4xl mx-auto space-y-8">
            {uploadType === null ? (
              <>
                <div className="text-center space-y-4">
                  <h2 className="text-2xl font-semibold">설문 데이터 유형을 선택하세요</h2>
                  <p className="text-muted-foreground">
                    업로드할 설문 데이터의 유형에 따라 적합한 분석 방법을 제공합니다
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* 군청 홈페이지 설문조사 */}
                  <Card 
                    className="cursor-pointer transition-all hover:shadow-lg hover:border-primary/50 group"
                    onClick={() => setUploadType("government")}
                  >
                    <CardHeader>
                      <div className="mx-auto mb-4 p-4 bg-chart-1/10 rounded-full w-fit group-hover:bg-chart-1/20 transition-colors">
                        <Building2 className="h-12 w-12 text-chart-1" />
                      </div>
                      <CardTitle className="text-center text-xl">군청 홈페이지 설문조사</CardTitle>
                      <CardDescription className="text-center">
                        집계된 응답 데이터 (문항별 선택지와 응답자 수)
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm text-muted-foreground">
                      <div className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 bg-chart-1 rounded-full mt-1.5"></div>
                        <span>각 문항별로 선택지와 응답자 수가 표 형태로 정리된 데이터</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 bg-chart-1 rounded-full mt-1.5"></div>
                        <span>군청 설문조사 시스템에서 다운로드한 Excel 파일</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 bg-chart-1 rounded-full mt-1.5"></div>
                        <span>빠른 분석과 시각화 제공</span>
                      </div>
                    </CardContent>
                  </Card>

                  {/* 구글 설문폼 */}
                  <Card 
                    className="cursor-pointer transition-all hover:shadow-lg hover:border-primary/50 group"
                    onClick={() => setUploadType("google")}
                  >
                    <CardHeader>
                      <div className="mx-auto mb-4 p-4 bg-chart-2/10 rounded-full w-fit group-hover:bg-chart-2/20 transition-colors">
                        <FileSpreadsheet className="h-12 w-12 text-chart-2" />
                      </div>
                      <CardTitle className="text-center text-xl">일반 구글 설문폼</CardTitle>
                      <CardDescription className="text-center">
                        개별 응답 데이터 (응답자별 원시 데이터)
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm text-muted-foreground">
                      <div className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 bg-chart-2 rounded-full mt-1.5"></div>
                        <span>각 행이 개별 응답자, 각 열이 질문인 형태의 데이터</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 bg-chart-2 rounded-full mt-1.5"></div>
                        <span>구글 설문지, 네이버 폼 등에서 다운로드한 CSV/Excel 파일</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 bg-chart-2 rounded-full mt-1.5"></div>
                        <span>AI 기반 자동 문항 분류 및 상세 분석</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Feature Overview */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
                  <div className="text-center p-6 bg-dashboard-card rounded-lg border">
                    <BarChart3 className="h-8 w-8 text-chart-1 mx-auto mb-3" />
                    <h3 className="font-semibold mb-2">자동 분류</h3>
                    <p className="text-sm text-muted-foreground">
                      단일선택, 다중선택, 척도, 주관식 문항 자동 인식
                    </p>
                  </div>
                  <div className="text-center p-6 bg-dashboard-card rounded-lg border">
                    <TrendingUp className="h-8 w-8 text-chart-2 mx-auto mb-3" />
                    <h3 className="font-semibold mb-2">다양한 시각화</h3>
                    <p className="text-sm text-muted-foreground">
                      파이차트, 막대차트, 워드클라우드 등 최적화된 차트
                    </p>
                  </div>
                  <div className="text-center p-6 bg-dashboard-card rounded-lg border">
                    <Brain className="h-8 w-8 text-chart-3 mx-auto mb-3" />
                    <h3 className="font-semibold mb-2">AI 분석</h3>
                    <p className="text-sm text-muted-foreground">
                      장문 응답 요약 및 감성 분석
                    </p>
                  </div>
                  <div className="text-center p-6 bg-dashboard-card rounded-lg border">
                    <FileText className="h-8 w-8 text-chart-4 mx-auto mb-3" />
                    <h3 className="font-semibold mb-2">보고서 다운로드</h3>
                    <p className="text-sm text-muted-foreground">
                      분석 결과를 다양한 형식으로 다운로드
                    </p>
                  </div>
                </div>
              </>
            ) : uploadType === "government" ? (
              <div className="space-y-4">
                <Button variant="outline" onClick={() => setUploadType(null)}>
                  ← 뒤로 가기
                </Button>
                <GovernmentSurveyUpload onUploadComplete={handleGovernmentUpload} />
              </div>
            ) : (
              <div className="space-y-4">
                <Button variant="outline" onClick={() => setUploadType(null)}>
                  ← 뒤로 가기
                </Button>
                <FileUpload onFileUpload={handleFileUpload} />
              </div>
            )}
          </div>
        ) : isAnalyzing ? (
          <div className="max-w-2xl mx-auto">
            <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-chart-3/5">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 p-3 bg-primary/10 rounded-full w-fit">
                  <Brain className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="text-2xl">AI가 설문 데이터를 분석 중입니다</CardTitle>
                <CardDescription className="text-lg">
                  {fileName}의 문항을 자동으로 분류하고 있습니다
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-center gap-3">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  <span className="text-muted-foreground">분석 진행 중...</span>
                </div>
                
                <div className="space-y-3 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                    <span>컬럼명과 데이터 패턴 분석</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-chart-2 rounded-full animate-pulse"></div>
                    <span>문항 유형 자동 분류 (단일선택, 다중선택, 척도, 주관식)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-chart-3 rounded-full animate-pulse"></div>
                    <span>OpenAI API를 통한 고급 분석</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-chart-4 rounded-full animate-pulse"></div>
                    <span>시각화를 위한 통계 계산</span>
                  </div>
                </div>

                <div className="bg-muted/50 rounded-lg p-4 text-center">
                  <p className="text-sm text-muted-foreground">
                    총 <span className="font-semibold text-foreground">{surveyData.length}개</span>의 응답 데이터를 처리하고 있습니다
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-dashboard-card p-6 rounded-lg border">
              <h2 className="text-xl font-semibold mb-2">분석 결과: {fileName}</h2>
              <p className="text-muted-foreground">
                총 {surveyData.length}개의 응답이 {questions.length}개 문항으로 분석되었습니다.
              </p>
            </div>
            
            <SurveyDashboard questions={questions} totalResponses={surveyData.length} fileName={fileName} />
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
