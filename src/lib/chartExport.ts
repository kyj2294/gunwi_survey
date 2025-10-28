import html2canvas from 'html2canvas';
import { toast } from 'sonner';

/**
 * 차트를 PNG 이미지로 다운로드
 */
export const downloadChartAsImage = async (
  elementRef: React.RefObject<HTMLElement>,
  fileName: string = 'chart.png'
) => {
  if (!elementRef.current) {
    toast.error('차트를 찾을 수 없습니다');
    return;
  }

  try {
    const canvas = await html2canvas(elementRef.current, {
      scale: 2,
      backgroundColor: '#ffffff',
      logging: false,
    });

    const blob = await new Promise<Blob>((resolve) => {
      canvas.toBlob((blob) => {
        resolve(blob!);
      }, 'image/png');
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success('차트가 다운로드되었습니다');
  } catch (error) {
    console.error('Chart download error:', error);
    toast.error('차트 다운로드에 실패했습니다');
  }
};

/**
 * 차트를 클립보드에 복사
 */
export const copyChartToClipboard = async (
  elementRef: React.RefObject<HTMLElement>
) => {
  if (!elementRef.current) {
    toast.error('차트를 찾을 수 없습니다');
    return;
  }

  try {
    const canvas = await html2canvas(elementRef.current, {
      scale: 2,
      backgroundColor: '#ffffff',
      logging: false,
    });

    const blob = await new Promise<Blob>((resolve) => {
      canvas.toBlob((blob) => {
        resolve(blob!);
      }, 'image/png');
    });

    await navigator.clipboard.write([
      new ClipboardItem({
        'image/png': blob,
      }),
    ]);

    toast.success('차트가 클립보드에 복사되었습니다');
  } catch (error) {
    console.error('Chart copy error:', error);
    toast.error('차트 복사에 실패했습니다');
  }
};
