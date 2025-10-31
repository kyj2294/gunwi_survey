import { useState } from "react";
import { FileUpload } from "@/components/survey/FileUpload";
import { GovernmentSurveyUpload } from "@/components/survey/GovernmentSurveyUpload";
import { SurveyDashboard } from "@/components/survey/SurveyDashboard";
import { analyzeQuestions, QuestionType } from "@/components/survey/QuestionAnalyzer";
import { BarChart3, Brain, FileText, TrendingUp, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import gunwiBrandLogo from "@/assets/gunwi-brand-logo2.jpg";
import googleLogo from "@/assets/google-logo2.png";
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
  return <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary rounded-xl shadow-lg">
                <BarChart3 className="h-8 w-8 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground">설문 분석 시스템</h1>
                <p className="text-muted-foreground mt-1">AI 기반 자동 설문 분석</p>
              </div>
            </div>
            {surveyData.length > 0 && <Button onClick={resetUpload} size="lg">
                새 설문 업로드
              </Button>}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-12">
        {surveyData.length === 0 ? <div className="max-w-6xl mx-auto space-y-12">
            {uploadType === null ? <>
                <div className="text-center space-y-4 max-w-3xl mx-auto">
                  <div className="inline-block px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium mb-2">
                    Step 1
                  </div>
                  <h2 className="text-3xl font-bold text-foreground">설문 데이터 유형 선택</h2>
                  <p className="text-muted-foreground text-lg">
                    군위군청 홈페이지 설문조사 또는 구글/오피스 설문 데이터세트를 분석할 수 있습니다
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* 군청 홈페이지 설문조사 */}
                  <Card className="cursor-pointer transition-all hover:shadow-xl hover:-translate-y-1 border-2 hover:border-primary group relative overflow-hidden" onClick={() => setUploadType("government")}>
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <CardHeader className="relative">
                      <div className="mx-auto mb-6 p-5 bg-primary/10 rounded-2xl w-fit group-hover:bg-primary/20 group-hover:scale-110 transition-all">
                        <img src={gunwiBrandLogo} alt="군위군 브랜드 로고" className="h-14 w-auto object-contain" />
                      </div>
                      <CardTitle className="text-center text-2xl mb-2">홈페이지 설문조사</CardTitle>
                      <CardDescription className="text-center text-base">
                        집계된 응답 데이터 분석
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm relative">
                      <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                        <span className="text-foreground">문항별 선택지와 응답자 수가 표 형태로 정리된 데이터</span>
                      </div>
                      <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                        <span className="text-foreground">군청 설문조사 시스템 Excel 파일</span>
                      </div>
                      <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                        <span className="text-foreground">빠른 분석과 시각화 제공</span>
                      </div>
                    </CardContent>
                  </Card>

                  {/* 구글 설문폼 */}
                  <Card className="cursor-pointer transition-all hover:shadow-xl hover:-translate-y-1 border-2 hover:border-primary group relative overflow-hidden" onClick={() => setUploadType("google")}>
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <CardHeader className="relative">
                      <div className="mx-auto mb-6 p-5 bg-primary/10 rounded-2xl w-fit group-hover:bg-primary/20 group-hover:scale-110 transition-all">
                        <img src={googleLogo} alt="구글 로고" className="h-14 w-auto object-contain" />
                      </div>
                      <CardTitle className="text-center text-2xl mb-2">구글 설문조사</CardTitle>
                      <CardDescription className="text-center text-base">
                        개별 응답 데이터 분석
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm relative">
                      <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                        <span className="text-foreground">응답자별 원시 데이터 형태</span>
                      </div>
                      <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                        <span className="text-foreground">구글폼, 네이버폼 CSV/Excel 파일</span>
                      </div>
                      <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                        <span className="text-foreground">AI 기반 자동 문항 분류</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Feature Overview */}
                <div className="mt-16 pt-12 border-t">
                  <div className="text-center mb-10">
                    <h3 className="text-2xl font-bold text-foreground mb-2">주요 기능</h3>
                    <p className="text-muted-foreground">AI 기반 자동화 분석 시스템</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="text-center p-8 bg-card rounded-xl border-2 hover:border-primary/50 transition-all group">
                      <div className="p-4 bg-primary/10 rounded-2xl w-fit mx-auto mb-4 group-hover:bg-primary/20 transition-colors">
                        <BarChart3 className="h-10 w-10 text-primary" />
                      </div>
                      <h3 className="font-bold text-lg mb-3 text-foreground">자동 분류</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        단일선택, 다중선택, 척도, 주관식 문항 자동 인식
                      </p>
                    </div>
                    <div className="text-center p-8 bg-card rounded-xl border-2 hover:border-primary/50 transition-all group">
                      <div className="p-4 bg-primary/10 rounded-2xl w-fit mx-auto mb-4 group-hover:bg-primary/20 transition-colors">
                        <TrendingUp className="h-10 w-10 text-primary" />
                      </div>
                      <h3 className="font-bold text-lg mb-3 text-foreground">다양한 시각화</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        파이차트, 막대차트, 워드클라우드 등 최적화된 차트
                      </p>
                    </div>
                    <div className="text-center p-8 bg-card rounded-xl border-2 hover:border-primary/50 transition-all group">
                      <div className="p-4 bg-primary/10 rounded-2xl w-fit mx-auto mb-4 group-hover:bg-primary/20 transition-colors">
                        <Brain className="h-10 w-10 text-primary" />
                      </div>
                      <h3 className="font-bold text-lg mb-3 text-foreground">AI 분석</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        장문 응답 요약 및 감성 분석
                      </p>
                    </div>
                    <div className="text-center p-8 bg-card rounded-xl border-2 hover:border-primary/50 transition-all group">
                      <div className="p-4 bg-primary/10 rounded-2xl w-fit mx-auto mb-4 group-hover:bg-primary/20 transition-colors">
                        <FileText className="h-10 w-10 text-primary" />
                      </div>
                      <h3 className="font-bold text-lg mb-3 text-foreground">보고서 다운로드</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        분석 결과를 다양한 형식으로 다운로드
                      </p>
                    </div>
                  </div>
                </div>
              </> : uploadType === "government" ? <div className="space-y-6">
                <Button variant="outline" size="lg" onClick={() => setUploadType(null)}>
                  ← 뒤로 가기
                </Button>
                <GovernmentSurveyUpload onUploadComplete={handleGovernmentUpload} />
              </div> : <div className="space-y-6">
                <Button variant="outline" size="lg" onClick={() => setUploadType(null)}>
                  ← 뒤로 가기
                </Button>
                <FileUpload onFileUpload={handleFileUpload} />
              </div>}
          </div> : isAnalyzing ? <div className="max-w-3xl mx-auto">
            <Card className="border-2 border-primary/20 shadow-xl">
              <CardHeader className="text-center pb-6">
                <div className="mx-auto mb-6 p-5 bg-primary rounded-2xl w-fit shadow-lg">
                  <Brain className="h-12 w-12 text-primary-foreground" />
                </div>
                <CardTitle className="text-3xl mb-3">AI 분석 진행 중</CardTitle>
                <CardDescription className="text-lg text-muted-foreground">
                  {fileName}의 문항을 자동으로 분류하고 있습니다
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-8 pb-8">
                <div className="flex items-center justify-center gap-4 py-4">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <span className="text-lg font-medium text-foreground">분석 진행 중...</span>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-start gap-4 p-4 rounded-xl bg-muted/50 border">
                    <div className="w-3 h-3 bg-primary rounded-full animate-pulse mt-1 flex-shrink-0"></div>
                    <span className="text-foreground">컬럼명과 데이터 패턴 분석</span>
                  </div>
                  <div className="flex items-start gap-4 p-4 rounded-xl bg-muted/50 border">
                    <div className="w-3 h-3 bg-primary rounded-full animate-pulse mt-1 flex-shrink-0"></div>
                    <span className="text-foreground">문항 유형 자동 분류 (단일선택, 다중선택, 척도, 주관식)</span>
                  </div>
                  <div className="flex items-start gap-4 p-4 rounded-xl bg-muted/50 border">
                    <div className="w-3 h-3 bg-primary rounded-full animate-pulse mt-1 flex-shrink-0"></div>
                    <span className="text-foreground">AI 기반 고급 분석 수행</span>
                  </div>
                  <div className="flex items-start gap-4 p-4 rounded-xl bg-muted/50 border">
                    <div className="w-3 h-3 bg-primary rounded-full animate-pulse mt-1 flex-shrink-0"></div>
                    <span className="text-foreground">시각화를 위한 통계 계산</span>
                  </div>
                </div>

                <div className="bg-primary/10 rounded-xl p-6 text-center border-2 border-primary/20">
                  <p className="text-base">
                    총 <span className="font-bold text-primary text-xl">{surveyData.length}개</span>의 응답 데이터를 처리하고 있습니다
                  </p>
                </div>
              </CardContent>
            </Card>
          </div> : <div className="max-w-[800px] mx-auto space-y-8">
            <Card className="border-2 shadow-lg">
              <CardHeader>
                <CardTitle className="text-2xl">분석 결과: {fileName}</CardTitle>
                <CardDescription className="text-base">
                  총 {surveyData.length}개의 응답이 {questions.length}개 문항으로 분석되었습니다
                </CardDescription>
              </CardHeader>
            </Card>
            
            <SurveyDashboard questions={questions} totalResponses={surveyData.length} fileName={fileName} />
          </div>}
      </main>
    </div>;
};
export default Index;