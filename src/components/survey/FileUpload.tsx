import { useState, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, FileText, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface FileUploadProps {
  onFileUpload: (data: any[], fileName: string) => void;
}

export const FileUpload = ({ onFileUpload }: FileUploadProps) => {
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

  const handleFile = async (file: File) => {
    if (!file.name.match(/\.(csv|xlsx?|tsv)$/i)) {
      toast({
        title: "지원하지 않는 파일 형식",
        description: "CSV, Excel 파일만 업로드 가능합니다.",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    
    try {
      // For demo purposes, we'll create sample data
      // In a real app, you'd parse the actual file here
      const sampleData = generateSampleSurveyData();
      
      setTimeout(() => {
        onFileUpload(sampleData, file.name);
        setUploadedFile(file.name);
        setIsUploading(false);
        toast({
          title: "파일 업로드 완료",
          description: `${file.name}이 성공적으로 분석되었습니다.`,
        });
      }, 1500);
    } catch (error) {
      setIsUploading(false);
      toast({
        title: "업로드 실패",
        description: "파일을 읽는 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    }
  };

  const generateSampleSurveyData = () => {
    return [
      {
        "참여자ID": "P001",
        "성별": "남성",
        "연령대": "20-29",
        "선호브랜드(다중선택)": "브랜드A,브랜드C",
        "만족도(5점척도)": 4,
        "개선사항": "더 빠른 배송",
        "추가의견": "전반적으로 만족하지만 배송 속도 개선이 필요합니다. 제품 품질은 우수하다고 생각합니다."
      },
      {
        "참여자ID": "P002",
        "성별": "여성",
        "연령대": "30-39",
        "선호브랜드(다중선택)": "브랜드B",
        "만족도(5점척도)": 5,
        "개선사항": "가격 경쟁력",
        "추가의견": "가격 대비 품질이 뛰어나고 고객 서비스도 친절합니다."
      },
      {
        "참여자ID": "P003",
        "성별": "남성",
        "연령대": "40-49",
        "선호브랜드(다중선택)": "브랜드A,브랜드B,브랜드D",
        "만족도(5점척도)": 3,
        "개선사항": "제품 다양성",
        "추가의견": "제품 선택의 폭이 더 넓어졌으면 좋겠습니다."
      },
      {
        "참여자ID": "P004",
        "성별": "여성",
        "연령대": "20-29",
        "선호브랜드(다중선택)": "브랜드C,브랜드D",
        "만족도(5점척도)": 4,
        "개선사항": "고객서비스",
        "추가의견": "제품은 만족하지만 고객 서비스 응답 시간이 길어서 아쉽습니다."
      },
      {
        "참여자ID": "P005",
        "성별": "남성",
        "연령대": "30-39",
        "선호브랜드(다중선택)": "브랜드A",
        "만족도(5점척도)": 5,
        "개선사항": "없음",
        "추가의견": "모든 면에서 만족하며 지속적으로 이용할 예정입니다."
      }
    ];
  };

  return (
    <Card className="border-2 border-dashed border-border transition-colors duration-200 hover:border-primary/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          설문 데이터 업로드
        </CardTitle>
        <CardDescription>
          Excel(.xlsx, .xls) 또는 CSV 파일을 업로드하여 설문 결과를 분석하세요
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
                  const input = document.getElementById('file-input') as HTMLInputElement;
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
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50"
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            {isUploading ? (
              <div className="space-y-4">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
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
                    id="file-input"
                    type="file"
                    accept=".csv,.xlsx,.xls,.tsv"
                    onChange={handleFileInput}
                    className="hidden"
                  />
                  <Button
                    onClick={() => document.getElementById('file-input')?.click()}
                  >
                    파일 선택
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  지원 형식: CSV, Excel (.xlsx, .xls), TSV
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};