import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Download, FileText, FileCode } from "lucide-react";
import { QuestionType, getQuestionStats } from "./QuestionAnalyzer";
import { useToast } from "@/hooks/use-toast";
import html2canvas from "html2canvas";

interface ReportExporterProps {
  questions: QuestionType[];
  totalResponses: number;
  fileName: string;
  aiAnalysis?: {[key: string]: string};
}

export const ReportExporter = ({ questions, totalResponses, fileName, aiAnalysis = {} }: ReportExporterProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const { toast } = useToast();

  const captureCharts = async (): Promise<string[]> => {
    const chartImages: string[] = [];
    
    for (let i = 0; i < questions.length; i++) {
      const chartContainer = document.querySelector(`[data-chart-container="chart-${i}"]`) as HTMLElement;
      
      if (chartContainer) {
        // 차트 컨테이너 내에서 data-chart-image 속성을 가진 요소 찾기
        const chartImageElement = chartContainer.querySelector('[data-chart-image="true"]') as HTMLElement;
        
        if (chartImageElement) {
          try {
            const canvas = await html2canvas(chartImageElement, {
              scale: 2,
              backgroundColor: '#ffffff',
              logging: false,
              useCORS: true,
            });
            chartImages.push(canvas.toDataURL('image/png'));
          } catch (error) {
            console.error(`차트 ${i} 캡처 실패:`, error);
            chartImages.push('');
          }
        } else {
          console.warn(`차트 ${i}의 이미지 영역을 찾을 수 없습니다.`);
          chartImages.push('');
        }
      } else {
        chartImages.push('');
      }
    }
    
    return chartImages;
  };

  const getQuestionTypeLabel = (type: string): string => {
    const labels: Record<string, string> = {
      'single-choice': '단일선택형',
      'multiple-choice': '다중선택형',
      'scale': '척도형',
      'short-text': '단답형',
      'long-text': '장문형',
    };
    return labels[type] || type;
  };

  const exportAsMarkdown = async () => {
    setIsCapturing(true);
    
    try {
      const chartImages = await captureCharts();
      
      let markdown = `# 설문 분석 보고서\n\n`;
      markdown += `**파일명:** ${fileName}\n\n`;
      markdown += `**총 응답자:** ${totalResponses}명\n\n`;
      markdown += `**총 문항 수:** ${questions.length}개\n\n`;
      markdown += `**분석 일시:** ${new Date().toLocaleString('ko-KR')}\n\n`;
      markdown += `---\n\n`;

    // 문항 유형별 통계
    const typeCount: Record<string, number> = {};
    questions.forEach(q => {
      typeCount[q.type] = (typeCount[q.type] || 0) + 1;
    });

    markdown += `## 문항 유형별 통계\n\n`;
    Object.entries(typeCount).forEach(([type, count]) => {
      markdown += `- **${getQuestionTypeLabel(type)}:** ${count}개\n`;
    });
    markdown += `\n---\n\n`;

      // 각 문항별 분석
      markdown += `## 문항별 상세 분석\n\n`;
      questions.forEach((question, index) => {
        markdown += `### ${index + 1}. ${question.label}\n\n`;
        markdown += `**문항 유형:** ${getQuestionTypeLabel(question.type)}\n\n`;
        markdown += `**분류 근거:** ${question.classificationReason}\n\n`;
        markdown += `**신뢰도:** ${(question.confidence * 100).toFixed(0)}%\n\n`;

        // 차트 이미지 추가
        if (chartImages[index]) {
          markdown += `#### 차트\n\n`;
          markdown += `![${question.label} 차트](${chartImages[index]})\n\n`;
        }

        // 통계 데이터 생성
        const stats = getQuestionStats(question);
        
        if (stats && 'distribution' in stats && Array.isArray(stats.distribution)) {
          markdown += `#### 응답 분포\n\n`;
          markdown += `| 선택지 | 응답 수 | 비율 |\n`;
          markdown += `|--------|---------|------|\n`;
          stats.distribution.forEach((item: any) => {
            markdown += `| ${item.name} | ${item.value}명 | ${item.percentage}% |\n`;
          });
          markdown += `\n`;
        }

        // 샘플 값 (최대 5개)
        if (question.data && question.data.length > 0) {
          markdown += `#### 샘플 응답\n\n`;
          const uniqueSamples = [...new Set(question.data)].slice(0, 5);
          uniqueSamples.forEach((value, i) => {
            markdown += `${i + 1}. ${value}\n`;
          });
          markdown += `\n`;
        }

        // AI 분석 추가
        const aiKey = `${question.column}-${index}`;
        if (aiAnalysis[aiKey]) {
          markdown += `#### AI 분석 결과\n\n`;
          markdown += `${aiAnalysis[aiKey]}\n\n`;
        }

        markdown += `---\n\n`;
      });

      // 다운로드
      const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `설문분석보고서_${fileName.replace(/\.[^/.]+$/, "")}_${new Date().getTime()}.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: "Markdown 파일 다운로드 완료",
        description: "보고서가 성공적으로 다운로드되었습니다.",
      });
      setIsOpen(false);
    } catch (error) {
      console.error('Markdown 내보내기 오류:', error);
      toast({
        title: "내보내기 실패",
        description: "보고서 생성 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsCapturing(false);
    }
  };

  const exportAsHTML = async () => {
    setIsCapturing(true);
    
    try {
      const chartImages = await captureCharts();
      
      let html = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>설문 분석 보고서</title>
  <style>
    body {
      font-family: 'Malgun Gothic', sans-serif;
      max-width: 1200px;
      margin: 0 auto;
      padding: 40px 20px;
      background-color: #f5f5f5;
      color: #333;
    }
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 40px;
      border-radius: 10px;
      margin-bottom: 30px;
    }
    h1 { margin: 0 0 20px 0; font-size: 2.5em; }
    .info { background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
    .info-item { display: inline-block; margin-right: 30px; }
    .info-label { font-weight: bold; color: #667eea; }
    .section { background: white; padding: 30px; border-radius: 8px; margin-bottom: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    h2 { color: #667eea; border-bottom: 2px solid #667eea; padding-bottom: 10px; }
    h3 { color: #764ba2; margin-top: 30px; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
    th { background-color: #667eea; color: white; }
    tr:hover { background-color: #f5f5f5; }
    .badge { display: inline-block; padding: 5px 12px; border-radius: 20px; font-size: 0.85em; margin-right: 10px; }
    .badge-type { background-color: #e3f2fd; color: #1976d2; }
    .sample-list { background-color: #f9f9f9; padding: 15px; border-left: 4px solid #667eea; margin: 10px 0; }
  </style>
</head>
<body>
  <div class="header">
    <h1>📊 설문 분석 보고서</h1>
    <p style="margin: 0; opacity: 0.9;">${fileName}</p>
  </div>

  <div class="info">
    <div class="info-item"><span class="info-label">총 응답자:</span> ${totalResponses}명</div>
    <div class="info-item"><span class="info-label">총 문항 수:</span> ${questions.length}개</div>
    <div class="info-item"><span class="info-label">분석 일시:</span> ${new Date().toLocaleString('ko-KR')}</div>
  </div>

  <div class="section">
    <h2>문항 유형별 통계</h2>`;

    // 문항 유형별 통계
    const typeCount: Record<string, number> = {};
    questions.forEach(q => {
      typeCount[q.type] = (typeCount[q.type] || 0) + 1;
    });

    html += `<table><thead><tr><th>문항 유형</th><th>개수</th></tr></thead><tbody>`;
    Object.entries(typeCount).forEach(([type, count]) => {
      html += `<tr><td>${getQuestionTypeLabel(type)}</td><td>${count}개</td></tr>`;
    });
    html += `</tbody></table></div>`;

      // 각 문항별 분석
      html += `<div class="section"><h2>문항별 상세 분석</h2>`;
      questions.forEach((question, index) => {
        html += `
        <div style="margin-top: 40px;">
          <h3>${index + 1}. ${question.label}</h3>
          <span class="badge badge-type">${getQuestionTypeLabel(question.type)}</span>`;
        
        html += `<p><strong>분류 근거:</strong> ${question.classificationReason}</p>`;
        html += `<p><strong>신뢰도:</strong> ${(question.confidence * 100).toFixed(0)}%</p>`;

        // 차트 이미지 추가
        if (chartImages[index]) {
          html += `<div style="margin: 20px 0; text-align: center;">
            <img src="${chartImages[index]}" alt="${question.label} 차트" style="max-width: 100%; border: 1px solid #ddd; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);" />
          </div>`;
        }

        // 통계 데이터 생성
        const stats = getQuestionStats(question);
        
        if (stats && 'distribution' in stats && Array.isArray(stats.distribution)) {
          html += `<h4>응답 분포</h4>`;
          html += `<table><thead><tr><th>선택지</th><th>응답 수</th><th>비율</th></tr></thead><tbody>`;
          stats.distribution.forEach((item: any) => {
            html += `<tr><td>${item.name}</td><td>${item.value}명</td><td>${item.percentage}%</td></tr>`;
          });
          html += `</tbody></table>`;
        }

        // 샘플 값 (최대 5개)
        if (question.data && question.data.length > 0) {
          html += `<h4>샘플 응답</h4><div class="sample-list">`;
          const uniqueSamples = [...new Set(question.data)].slice(0, 5);
          uniqueSamples.forEach((value, i) => {
            html += `<div>${i + 1}. ${value}</div>`;
          });
          html += `</div>`;
        }

        // AI 분석 추가
        const aiKey = `${question.column}-${index}`;
        if (aiAnalysis[aiKey]) {
          html += `<h4>AI 분석 결과</h4>`;
          html += `<div style="background-color: #f0f7ff; border-left: 4px solid #667eea; padding: 20px; margin: 20px 0; border-radius: 8px;">`;
          html += `<p style="line-height: 1.6; white-space: pre-wrap;">${aiAnalysis[aiKey]}</p>`;
          html += `</div>`;
        }

        html += `</div>`;
      });

      html += `</div></body></html>`;

      // 다운로드
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `설문분석보고서_${fileName.replace(/\.[^/.]+$/, "")}_${new Date().getTime()}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: "HTML 파일 다운로드 완료",
        description: "보고서가 성공적으로 다운로드되었습니다. 브라우저에서 열어보세요.",
      });
      setIsOpen(false);
    } catch (error) {
      console.error('HTML 내보내기 오류:', error);
      toast({
        title: "내보내기 실패",
        description: "보고서 생성 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsCapturing(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="gap-2">
          <Download className="h-5 w-5" />
          보고서 다운로드
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>보고서 형식 선택</DialogTitle>
          <DialogDescription>
            분석 결과를 다운로드할 형식을 선택하세요
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 pt-4">
          <Button
            variant="outline"
            className="w-full justify-start gap-3 h-auto py-4"
            onClick={exportAsHTML}
            disabled={isCapturing}
          >
            <FileCode className="h-5 w-5 text-chart-2" />
            <div className="text-left">
              <div className="font-semibold">HTML 파일 {isCapturing && '(생성 중...)'}</div>
              <div className="text-xs text-muted-foreground">
                차트 포함, 브라우저에서 바로 열어볼 수 있는 보고서
              </div>
            </div>
          </Button>

          <Button
            variant="outline"
            className="w-full justify-start gap-3 h-auto py-4"
            onClick={exportAsMarkdown}
            disabled={isCapturing}
          >
            <FileText className="h-5 w-5 text-chart-3" />
            <div className="text-left">
              <div className="font-semibold">Markdown 파일 {isCapturing && '(생성 중...)'}</div>
              <div className="text-xs text-muted-foreground">
                차트 이미지 포함, 쉽게 편집 가능한 보고서
              </div>
            </div>
          </Button>

          <div className="pt-4 px-2 text-xs text-muted-foreground">
            <p className="mb-2">💡 <strong>HWP 변환 방법:</strong></p>
            <ul className="list-disc pl-5 space-y-1">
              <li>HTML 파일을 브라우저에서 열고 인쇄 → PDF 저장</li>
              <li>한컴오피스(한글)에서 PDF 또는 HTML 열기 → HWP로 저장</li>
              <li>Markdown은 Pandoc 등의 도구로 DOCX 변환 후 HWP로 저장</li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
