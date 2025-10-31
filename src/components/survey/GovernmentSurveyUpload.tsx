import { useState, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, FileText, CheckCircle, Building2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import * as XLSX from "xlsx";
import { QuestionType } from "./QuestionAnalyzer";

interface GovernmentSurveyUploadProps {
  onUploadComplete: (questions: QuestionType[], fileName: string, totalResponses: number) => void;
}

export const GovernmentSurveyUpload = ({ onUploadComplete }: GovernmentSurveyUploadProps) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const { toast } = useToast();

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFile(files[0]);
    }
  }, []);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      handleFile(files[0]);
    }
  }, []);

  const parseGovernmentSurvey = (file: File): Promise<{ questions: QuestionType[], totalResponses: number }> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: "" }) as any[][];

          // 총 응답자 수 추출
          let totalResponses = 0;
          const firstRowText = jsonData[1]?.[0]?.toString() || "";
          const responseMatch = firstRowText.match(/응답자수\s*(\d+)명/);
          if (responseMatch) {
            totalResponses = parseInt(responseMatch[1]);
          }

          const questions: QuestionType[] = [];
          let i = 2; // 첫 번째 문항 시작 (0: 제목, 1: 응답자수)

          while (i < jsonData.length) {
            const row = jsonData[i];
            const cellText = row[0]?.toString().trim() || "";

            // 문항 패턴 감지: "숫자. 질문 내용"
            const questionMatch = cellText.match(/^(\d+)\.\s*(.+)/);
            
            if (questionMatch) {
              const questionNumber = questionMatch[1];
              const questionText = questionMatch[2];
              const options: { label: string; count: number }[] = [];
              
              // 다음 행이 "응답자수" 헤더인지 확인
              i++;
              if (i < jsonData.length && jsonData[i][1]?.toString().trim() === "응답자수") {
                i++; // 헤더 다음 행부터 선택지 시작
              }

              // 선택지와 응답자수 수집
              while (i < jsonData.length) {
                const optionRow = jsonData[i];
                const optionLabel = optionRow[0]?.toString().trim();
                const optionCountStr = optionRow[1]?.toString().trim();

                // 빈 행이나 다음 문항이 시작되면 중단
                if (!optionLabel || optionLabel.match(/^\d+\./)) {
                  break;
                }

                // 유효한 선택지만 추가 (빈 문자열, "없음", 공백 제외)
                if (optionLabel && optionLabel !== '' && optionLabel !== '없음') {
                  const optionCount = parseInt(optionCountStr) || 0;
                  options.push({
                    label: optionLabel,
                    count: optionCount
                  });
                }

                i++;
              }

              // 문항 유형 결정
              let questionType: QuestionType['type'] = 'single-choice';
              
              // 1순위: 척도형 문항 감지 (숫자로만 구성된 연속된 선택지)
              const isScaleQuestion = (() => {
                if (options.length < 3) return false;
                
                // 모든 선택지가 숫자인지 확인
                const numericOptions = options.filter(opt => {
                  const trimmed = opt.label.trim();
                  return /^\d+$/.test(trimmed) || /^[\d.]+점?$/.test(trimmed);
                });
                
                if (numericOptions.length < options.length * 0.8) return false;
                
                // 숫자 추출 및 정렬
                const numbers = numericOptions
                  .map(opt => parseInt(opt.label.replace(/[^\d]/g, '')))
                  .filter(num => !isNaN(num))
                  .sort((a, b) => a - b);
                
                if (numbers.length < 3) return false;
                
                const min = numbers[0];
                const max = numbers[numbers.length - 1];
                const range = max - min;
                
                // 척도 범위 확인 (2-10 사이)
                if (range < 2 || range > 10) return false;
                
                // 연속된 숫자 패턴 확인
                let consecutiveCount = 1;
                for (let i = 1; i < numbers.length; i++) {
                  if (numbers[i] === numbers[i-1] + 1) {
                    consecutiveCount++;
                  }
                }
                
                return consecutiveCount >= 3;
              })();
              
              if (isScaleQuestion) {
                questionType = 'scale';
              }
              // 2순위: 중복 선택 가능 문항 감지
              else if (questionText.includes('중복') || questionText.includes('복수')) {
                questionType = 'multiple-choice';
              }
              // 3순위: 서술형/주관식 문항 감지 (응답 고유성 기반)
              else {
                const openEndedKeywords = ['추가로', '기타', '의견', '제안', '바라는', '말씀', '생각', '자유롭게', '서술', '사유', '이유'];
                const isOpenEnded = openEndedKeywords.some((keyword) => questionText.includes(keyword));

                // 선택지가 없거나 매우 적으면 주관식으로 판단
                const hasVeryFewOptions = options.length === 0 || (options.length === 1 && options[0].label === '');

                // 응답의 고유성(서로 다른 답변 비율) 계산
                const normalize = (s: string) => s.trim().toLowerCase();
                const countsMap = new Map<string, number>();
                for (const opt of options) {
                  const key = normalize(opt.label || '');
                  if (!key) continue;
                  countsMap.set(key, (countsMap.get(key) || 0) + (opt.count || 1));
                }
                const uniqueCount = countsMap.size;
                const effectiveResponses = Array.from(countsMap.values()).reduce((a, b) => a + b, 0) || options.length;
                const uniqueRatio = effectiveResponses > 0 ? uniqueCount / effectiveResponses : 1; // 1이면 전부 고유

                const isLikelySubjective = uniqueRatio >= 0.7; // 서로 다른 답이 다수

                if (isOpenEnded || hasVeryFewOptions || isLikelySubjective) {
                  // 가중 평균 길이로 long vs short 구분
                  const totalLen = Array.from(countsMap.entries()).reduce((sum, [k, c]) => sum + k.length * c, 0);
                  const avgResponseLength = effectiveResponses > 0 ? totalLen / effectiveResponses : 0;
                  questionType = avgResponseLength > 50 || isOpenEnded ? 'long-text' : 'short-text';
                }
              }

              // 통계 데이터 생성
              const totalCount = options.reduce((sum, opt) => sum + opt.count, 0);
              const statistics = options.map(opt => ({
                value: opt.label,
                count: opt.count,
                percentage: totalCount > 0 ? (opt.count / totalCount) * 100 : 0
              }));

              // 통계 데이터를 data 배열로 변환 (기존 QuestionType 형식에 맞춤)
              const dataArray: string[] = [];
              
              if (questionType === 'long-text' || questionType === 'short-text') {
                // 주관식: 각 선택지가 개별 응답 텍스트
                options.forEach(opt => {
                  if (opt.label && opt.label.trim() !== '') {
                    dataArray.push(opt.label);
                  }
                });
              } else {
                // 객관식: 응답 횟수만큼 선택지 반복
                options.forEach(opt => {
                  for (let i = 0; i < opt.count; i++) {
                    dataArray.push(opt.label);
                  }
                });
              }

              questions.push({
                column: `Q${questionNumber}`,
                type: questionType,
                label: questionText,
                data: dataArray,
                classificationReason: `군청 설문조사 양식에서 자동 분류됨`,
                confidence: 0.95,
                isObjective: ['single-choice', 'multiple-choice', 'scale'].includes(questionType)
              });
            } else {
              i++;
            }
          }

          if (questions.length === 0) {
            reject(new Error("유효한 설문 문항을 찾을 수 없습니다."));
            return;
          }

          resolve({ questions, totalResponses: totalResponses || 1 });
        } catch (error) {
          console.error("파싱 오류:", error);
          reject(error);
        }
      };
      reader.onerror = () => reject(new Error("파일을 읽을 수 없습니다."));
      reader.readAsArrayBuffer(file);
    });
  };

  const handleFile = async (file: File) => {
    if (!file.name.match(/\.(xlsx?|xls)$/i)) {
      toast({
        title: "지원하지 않는 파일 형식",
        description: "Excel 파일(.xlsx, .xls)만 업로드 가능합니다.",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    
    try {
      const { questions, totalResponses } = await parseGovernmentSurvey(file);
      
      if (questions.length === 0) {
        throw new Error("파일에 유효한 설문 문항이 없습니다.");
      }
      
      onUploadComplete(questions, file.name, totalResponses);
      setUploadedFile(file.name);
      setIsUploading(false);
      toast({
        title: "파일 업로드 완료",
        description: `${file.name}이 성공적으로 분석되었습니다. (${questions.length}개 문항, ${totalResponses}명 응답)`,
      });
    } catch (error) {
      setIsUploading(false);
      toast({
        title: "업로드 실패",
        description: error instanceof Error ? error.message : "파일을 읽는 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="border-2 border-dashed border-border transition-colors duration-200 hover:border-chart-1/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-chart-1" />
          군청 설문조사 양식 업로드
        </CardTitle>
        <CardDescription>
          집계된 설문 데이터 Excel 파일을 업로드하세요 (문항별 선택지와 응답자 수 포함)
        </CardDescription>
      </CardHeader>
      <CardContent>
        {uploadedFile ? (
          <div className="flex items-center justify-center p-8 text-center">
            <div className="space-y-4">
              <CheckCircle className="h-12 w-12 text-dashboard-success mx-auto" />
              <div>
                <p className="font-medium text-dashboard-success">업로드 완료</p>
                <p className="text-sm text-muted-foreground mt-1">{uploadedFile}</p>
              </div>
              <Button 
                variant="outline" 
                onClick={() => {
                  setUploadedFile(null);
                  const input = document.getElementById('gov-file-input') as HTMLInputElement;
                  if (input) input.value = '';
                }}
              >
                다른 파일 업로드
              </Button>
            </div>
          </div>
        ) : (
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors duration-200 ${
              isDragOver
                ? "border-chart-1 bg-chart-1/5"
                : "border-border hover:border-chart-1/50"
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            {isUploading ? (
              <div className="space-y-4">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-chart-1 mx-auto"></div>
                <p className="text-muted-foreground">파일을 분석하고 있습니다...</p>
              </div>
            ) : (
              <div className="space-y-4">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto" />
                <div>
                  <p className="text-lg font-medium">파일을 여기에 드래그하거나</p>
                  <p className="text-muted-foreground">아래 버튼을 클릭하여 선택하세요</p>
                </div>
                <div>
                  <input
                    id="gov-file-input"
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleFileInput}
                    className="hidden"
                  />
                  <Button
                    onClick={() => document.getElementById('gov-file-input')?.click()}
                    className="bg-chart-1 hover:bg-chart-1/90"
                  >
                    파일 선택
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  지원 형식: Excel (.xlsx, .xls)
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
