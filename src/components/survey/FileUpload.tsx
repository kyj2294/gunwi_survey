import { useState, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, FileText, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Papa from "papaparse";
import * as XLSX from "xlsx";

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

  const parseExcelFile = (file: File): Promise<any[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
          
          if (jsonData.length < 2) {
            reject(new Error("파일에 데이터가 충분하지 않습니다. 최소 헤더와 1개 이상의 데이터 행이 필요합니다."));
            return;
          }
          
          // Convert to object format with headers
          const headers = jsonData[0] as string[];
          const dataRows = jsonData.slice(1).filter(row => 
            Array.isArray(row) && row.some(cell => cell !== null && cell !== undefined && cell !== "")
          );
          
          const formattedData = dataRows.map(row => {
            const obj: any = {};
            headers.forEach((header, index) => {
              if (header && header.trim() !== "") {
                obj[header.trim()] = row[index] || "";
              }
            });
            return obj;
          });
          
          resolve(formattedData);
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = () => reject(new Error("파일을 읽을 수 없습니다."));
      reader.readAsArrayBuffer(file);
    });
  };

  const parseCSVFile = (file: File): Promise<any[]> => {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        encoding: "UTF-8",
        complete: (results) => {
          if (results.errors.length > 0) {
            reject(new Error(`CSV 파싱 오류: ${results.errors[0].message}`));
            return;
          }
          
          if (!results.data || results.data.length === 0) {
            reject(new Error("파일에 데이터가 없습니다."));
            return;
          }
          
          // Filter out completely empty rows
          const filteredData = results.data.filter(row => 
            Object.values(row).some(value => 
              value !== null && value !== undefined && String(value).trim() !== ""
            )
          );
          
          if (filteredData.length === 0) {
            reject(new Error("유효한 데이터가 없습니다."));
            return;
          }
          
          resolve(filteredData);
        },
        error: (error) => reject(error)
      });
    });
  };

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
      let parsedData: any[];
      
      if (file.name.match(/\.(xlsx?|xls)$/i)) {
        parsedData = await parseExcelFile(file);
      } else if (file.name.match(/\.(csv|tsv)$/i)) {
        parsedData = await parseCSVFile(file);
      } else {
        throw new Error("지원하지 않는 파일 형식입니다.");
      }
      
      if (parsedData.length === 0) {
        throw new Error("파일에 유효한 데이터가 없습니다.");
      }
      
      onFileUpload(parsedData, file.name);
      setUploadedFile(file.name);
      setIsUploading(false);
      toast({
        title: "파일 업로드 완료",
        description: `${file.name}이 성공적으로 분석되었습니다. (${parsedData.length}개 응답)`,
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