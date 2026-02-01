export interface QuestionType {
  type: 'single-choice' | 'multiple-choice' | 'scale' | 'short-text' | 'long-text';
  column: string;
  label: string;
  data: any[];
  classificationReason: string;
  confidence: number;
  isObjective: boolean;
}

export const analyzeQuestions = async (data: any[]): Promise<QuestionType[]> => {
  if (!data || data.length === 0) return [];

  const questions: QuestionType[] = [];
  const columns = Object.keys(data[0]);

  // 불필요한 컬럼 필터링 (ID, 타임스탬프, 메타데이터 등)
  const filteredColumns = columns.filter(column => {
    const lowerCol = column.toLowerCase();
    return !lowerCol.includes('id') && 
           !lowerCol.includes('번호') &&
           !lowerCol.includes('timestamp') &&
           !lowerCol.includes('타임스탬프') &&
           !lowerCol.includes('created') &&
           !lowerCol.includes('updated') &&
           !lowerCol.includes('date') &&
           !lowerCol.includes('time') &&
           !lowerCol.includes('수정') &&
           !lowerCol.includes('생성') &&
           !lowerCol.includes('일시') &&
           !lowerCol.includes('등록') &&
           !lowerCol.match(/^\d+$/) && // 순번만 있는 컬럼
           !lowerCol.includes('index') &&
           !lowerCol.includes('순번');
  });

  console.log('전체 컬럼:', columns);
  console.log('필터링된 컬럼:', filteredColumns);
  
  // Prepare data for AI analysis
  const columnsForAI = filteredColumns
    .map(column => {
      const values = data.map(row => row[column]).filter(val => val !== null && val !== undefined && val !== '');
      if (values.length === 0) return null;
      
      const uniqueValues = new Set(values);
      const avgLength = values.reduce((sum, val) => sum + getKoreanAwareLength(String(val)), 0) / values.length;
      
      return {
        column,
        sampleData: values.slice(0, 10), // 샘플 10개만 전송
        uniqueCount: uniqueValues.size,
        avgLength: Math.round(avgLength)
      };
    })
    .filter(Boolean);

  try {
    // AI 분석 시도
    const aiResults = await analyzeWithAI(columnsForAI);
    
    // AI 결과를 QuestionType 형식으로 변환
    aiResults.forEach(result => {
      const values = data.map(row => row[result.column]).filter(val => val !== null && val !== undefined && val !== '');
      
      questions.push({
        type: result.type,
        column: result.column,
        label: result.column,
        data: values,
        classificationReason: `AI 분석: ${result.reason}`,
        confidence: result.confidence,
        isObjective: result.isObjective
      });
    });

    console.log('AI 분석 완료:', questions.length, '개 문항');
    console.log('필터링된 컬럼들:', questions.map(q => q.column));
    return questions;
    
  } catch (error) {
    console.warn('AI 분석 실패, 기존 로직 사용:', error);
    
    // AI 분석 실패 시 기존 로직으로 폴백
    filteredColumns.forEach(column => {
      const values = data.map(row => row[column]).filter(val => val !== null && val !== undefined && val !== '');
      
      if (values.length === 0) return;

      const uniqueValues = new Set(values);
      const avgLength = values.reduce((sum, val) => sum + getKoreanAwareLength(String(val)), 0) / values.length;
      const uniqueRatio = uniqueValues.size / values.length;

      // Enhanced classification logic
      const classification = classifyQuestion(values, uniqueValues, avgLength, uniqueRatio);
      
      questions.push({
        type: classification.type,
        column,
        label: column,
        data: values,
        classificationReason: `규칙 기반: ${classification.reason}`,
        confidence: classification.confidence,
        isObjective: ['single-choice', 'multiple-choice', 'scale'].includes(classification.type)
      });
    });

    return questions;
  }
};

// AI 분석 함수
const analyzeWithAI = async (columns: any[]) => {
  const response = await fetch(`https://bxmnukwegbimbinalcpp.supabase.co/functions/v1/analyze-survey-questions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ4bW51a3dlZ2JpbWJpbmFsY3BwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDY3NzM0NDEsImV4cCI6MjA2MjM0OTQ0MX0.qTa2KyZNAxZIDfElackjxsV7qNfNNUB19lZEHohLT9Y`
    },
    body: JSON.stringify({ columns })
  });

  if (!response.ok) {
    throw new Error(`AI 분석 실패: ${response.status}`);
  }

  const data = await response.json();
  return data.results;
};

// 한국어 길이를 고려한 문자 길이 계산
const getKoreanAwareLength = (text: string): number => {
  // 한글 문자는 2배 가중치, 영문/숫자는 1배
  let length = 0;
  for (const char of text) {
    if (/[가-힣]/.test(char)) {
      length += 2;
    } else {
      length += 1;
    }
  }
  return length;
};

// 응답 품질 평가 헬퍼 함수들
const getMeaningfulResponseRate = (values: any[]): number => {
  const meaninglessPatterns = ['없음', '없다', '없어요', '없습니다', '모름', '모르겠음', 'x', 'X', '-', '.', ''];
  const meaningful = values.filter(val => {
    const str = String(val).trim().toLowerCase();
    if (!str || str.length <= 1) return false;
    return !meaninglessPatterns.some(pattern => str === pattern.toLowerCase() || str.startsWith(pattern.toLowerCase()));
  });
  return meaningful.length / values.length;
};

const getNumericValidityRate = (values: any[]): number => {
  const numeric = values.filter(val => {
    const num = Number(val);
    return !isNaN(num) && isFinite(num);
  });
  return numeric.length / values.length;
};

// 향상된 문항 분류 함수
const classifyQuestion = (values: any[], uniqueValues: Set<any>, avgLength: number, uniqueRatio: number) => {
  // 1. 장문형 텍스트 (평균 길이 > 100자 또는 한국어 기준 50자)
  if (avgLength > 100 || (avgLength > 50 && hasKoreanText(values))) {
    const responseRate = getMeaningfulResponseRate(values);
    let baseConfidence = avgLength > 150 ? 0.95 : 0.8;
    
    // 응답률에 따른 신뢰도 조정
    if (responseRate < 0.5) {
      baseConfidence = Math.max(0.5, baseConfidence - 0.2);
    } else if (responseRate < 0.8) {
      baseConfidence = Math.max(0.6, baseConfidence - 0.1);
    }
    
    return {
      type: 'long-text' as const,
      reason: `평균 글자 수 ${Math.round(avgLength)}자, 유효 응답률 ${(responseRate * 100).toFixed(1)}%로 장문형으로 판단`,
      confidence: baseConfidence
    };
  }

  // 2. 척도형 문항 검사 (개선된 로직)
  const scaleResult = isEnhancedScaleQuestion(values);
  if (scaleResult.isScale) {
    const numericRate = getNumericValidityRate(values);
    let confidence = scaleResult.confidence;
    
    // 숫자 유효성에 따른 신뢰도 조정
    if (numericRate < 0.7) {
      confidence = Math.max(0.5, confidence - 0.15);
    } else if (numericRate < 0.9) {
      confidence = Math.max(0.6, confidence - 0.1);
    }
    
    return {
      type: 'scale' as const,
      reason: `${scaleResult.reason}, 숫자 유효율 ${(numericRate * 100).toFixed(1)}%`,
      confidence
    };
  }

  // 3. 다중선택 문항 검사 (개선된 구분자)
  const multipleResult = hasEnhancedMultipleChoices(values);
  if (multipleResult.hasMultiple) {
    // 다중선택 신뢰도는 이미 hasEnhancedMultipleChoices에서 계산됨
    return {
      type: 'multiple-choice' as const,
      reason: multipleResult.reason,
      confidence: multipleResult.confidence
    };
  }

  // 4. 단답형 vs 객관식 구분 (개선된 로직)
  if (uniqueRatio > 0.7 && avgLength > 3) {
    const responseRate = getMeaningfulResponseRate(values);
    const koreanTextRatio = values.filter(val => hasKoreanText([val])).length / values.length;
    let baseConfidence = koreanTextRatio > 0.5 ? 0.85 : 0.7;
    
    // 응답률에 따른 신뢰도 조정
    if (responseRate < 0.5) {
      baseConfidence = Math.max(0.5, baseConfidence - 0.15);
    } else if (responseRate < 0.8) {
      baseConfidence = Math.max(0.6, baseConfidence - 0.1);
    }
    
    return {
      type: 'short-text' as const,
      reason: `고유값 비율 ${(uniqueRatio * 100).toFixed(1)}%, 평균 ${Math.round(avgLength)}자, 유효 응답률 ${(responseRate * 100).toFixed(1)}%로 단답형으로 판단`,
      confidence: baseConfidence
    };
  }

  // 5. 단일선택 (객관식)
  const responseRate = getMeaningfulResponseRate(values);
  let baseConfidence = uniqueRatio < 0.3 ? 0.9 : 0.7;
  
  // 응답률에 따른 신뢰도 조정
  if (responseRate < 0.5) {
    baseConfidence = Math.max(0.5, baseConfidence - 0.15);
  } else if (responseRate < 0.8) {
    baseConfidence = Math.max(0.6, baseConfidence - 0.1);
  }
  
  return {
    type: 'single-choice' as const,
    reason: `${uniqueValues.size}개 선택지, 고유값 비율 ${(uniqueRatio * 100).toFixed(1)}%, 유효 응답률 ${(responseRate * 100).toFixed(1)}%로 객관식으로 판단`,
    confidence: baseConfidence
  };
};

// 한국어 텍스트 포함 여부 확인
const hasKoreanText = (values: any[]): boolean => {
  return values.some(val => /[가-힣]/.test(String(val)));
};

// 향상된 척도형 문항 검사
const isEnhancedScaleQuestion = (values: any[]) => {
  const numericValues = values.filter(val => {
    const num = Number(val);
    return !isNaN(num) && isFinite(num);
  });
  
  if (numericValues.length < values.length * 0.7) {
    return { isScale: false, reason: '', confidence: 0 };
  }

  const numbers = numericValues.map(val => Number(val));
  const min = Math.min(...numbers);
  const max = Math.max(...numbers);
  const range = max - min;
  
  // 척도 패턴 검사
  const isValidRange = range >= 2 && range <= 10;
  const startsFromLowNumber = min >= 0 && min <= 2;
  const hasConsecutiveNumbers = checkConsecutiveNumbers(numbers);
  
  if (isValidRange && startsFromLowNumber && hasConsecutiveNumbers) {
    return {
      isScale: true,
      reason: `${min}-${max}점 척도 (범위: ${range})`,
      confidence: hasConsecutiveNumbers ? 0.9 : 0.7
    };
  }
  
  return { isScale: false, reason: '', confidence: 0 };
};

// 연속된 숫자 패턴 확인
const checkConsecutiveNumbers = (numbers: number[]): boolean => {
  const uniqueNumbers = [...new Set(numbers)].sort((a, b) => a - b);
  if (uniqueNumbers.length < 3) return false;
  
  let consecutiveCount = 1;
  for (let i = 1; i < uniqueNumbers.length; i++) {
    if (uniqueNumbers[i] === uniqueNumbers[i-1] + 1) {
      consecutiveCount++;
    } else {
      consecutiveCount = 1;
    }
  }
  
  return consecutiveCount >= 3;
};

// 향상된 다중선택 검사 (구글 설문조사 세미콜론 패턴 우선 감지)
const hasEnhancedMultipleChoices = (values: any[]) => {
  // 구글 설문조사 다중선택 패턴: 세미콜론(;)으로 구분
  // 예: "옵션1;옵션2;옵션3"
  let semicolonCount = 0;
  let semicolonSeparators = 0;
  const allSemicolonChoices: string[] = [];
  
  values.forEach(val => {
    const str = String(val).trim();
    if (str.includes(';')) {
      semicolonCount++;
      const choices = str.split(';').map(s => s.trim()).filter(s => s.length > 0);
      semicolonSeparators += choices.length - 1;
      choices.forEach(choice => {
        if (!allSemicolonChoices.includes(choice)) {
          allSemicolonChoices.push(choice);
        }
      });
    }
  });
  
  const semicolonRatio = semicolonCount / values.length;
  
  // 구글 설문조사 다중선택 패턴 감지: 
  // 1. 대부분의 응답(50% 이상)에 세미콜론이 있고
  // 2. 세미콜론으로 분리된 선택지들이 반복되는 패턴
  if (semicolonRatio > 0.5 && allSemicolonChoices.length > 0) {
    // 선택지가 반복적으로 나타나는지 확인
    const choiceFrequency: Record<string, number> = {};
    values.forEach(val => {
      const str = String(val).trim();
      const choices = str.split(';').map(s => s.trim()).filter(s => s.length > 0);
      choices.forEach(choice => {
        choiceFrequency[choice] = (choiceFrequency[choice] || 0) + 1;
      });
    });
    
    // 2회 이상 나타나는 선택지가 있으면 다중선택으로 판단
    const repeatedChoices = Object.values(choiceFrequency).filter(count => count >= 2).length;
    if (repeatedChoices >= 2) {
      return {
        hasMultiple: true,
        reason: `구글 설문조사 형식 감지: 세미콜론(;) 구분자로 ${allSemicolonChoices.length}개 선택지, 응답의 ${(semicolonRatio * 100).toFixed(1)}%에서 다중선택 패턴 발견`,
        confidence: semicolonRatio > 0.7 ? 0.95 : 0.85
      };
    }
  }
  
  // 기존 로직: 다른 구분자 검사
  const multipleIndicators = [',', '/', '｜', '·'];
  let multipleCount = 0;
  let totalSeparators = 0;
  
  values.forEach(val => {
    const str = String(val);
    const hasMultiple = multipleIndicators.some(indicator => str.includes(indicator));
    if (hasMultiple) {
      multipleCount++;
      multipleIndicators.forEach(indicator => {
        totalSeparators += (str.split(indicator).length - 1);
      });
    }
  });
  
  const multipleRatio = multipleCount / values.length;
  
  if (multipleRatio > 0.3) {
    return {
      hasMultiple: true,
      reason: `응답의 ${(multipleRatio * 100).toFixed(1)}%에서 다중선택 구분자 발견`,
      confidence: multipleRatio > 0.7 ? 0.95 : 0.8
    };
  }
  
  return { hasMultiple: false, reason: '', confidence: 0 };
};

export const getQuestionStats = (question: QuestionType) => {
  const { data, type } = question;

  switch (type) {
    case 'single-choice':
      // 척도 의도가 있는지 확인 (10점척도, 7점척도, 5점척도 등)
      const isScaleIntent = question.classificationReason && 
        (question.classificationReason.includes('척도') || 
         question.classificationReason.includes('점수'));
      return getSingleChoiceStats(data, isScaleIntent);
    case 'multiple-choice':
      return getMultipleChoiceStats(data);
    case 'scale':
      return getScaleStats(data);
    case 'short-text':
      return getShortTextStats(data);
    case 'long-text':
      return getLongTextStats(data);
    default:
      return {};
  }
};

const getSingleChoiceStats = (data: any[], isScale: boolean = false) => {
  const counts: Record<string, number> = {};
  
  // 빈 값 필터링
  const validData = data.filter(val => {
    return val !== null && val !== undefined && String(val).trim() !== '';
  });
  
  console.log('단일선택 - 원본 데이터:', data.length, '유효 데이터:', validData.length);
  
  validData.forEach(val => {
    const key = String(val).trim();
    counts[key] = (counts[key] || 0) + 1;
  });

  if (Object.keys(counts).length === 0) {
    return {
      total: data.length,
      distribution: [{
        name: '응답 없음',
        value: 0,
        percentage: '0.0'
      }]
    };
  }

  // 척도형인 경우 평균 계산
  let average: string | undefined = undefined;
  if (isScale) {
    const numbers = validData.map(val => Number(val)).filter(num => !isNaN(num) && isFinite(num));
    if (numbers.length > 0) {
      average = (numbers.reduce((sum, num) => sum + num, 0) / numbers.length).toFixed(2);
    }
  }

  return {
    total: validData.length,
    average,
    distribution: Object.entries(counts)
      .sort(([,a], [,b]) => b - a)
      .map(([key, value]) => ({
        name: key,
        value,
        percentage: (value / validData.length * 100).toFixed(1)
      }))
  };
};

const getMultipleChoiceStats = (data: any[]) => {
  const counts: Record<string, number> = {};
  
  // 빈 값 필터링
  const validData = data.filter(val => {
    return val !== null && val !== undefined && String(val).trim() !== '';
  });
  
  console.log('다중선택 - 원본 데이터:', data.length, '유효 데이터:', validData.length);
  console.log('다중선택 - 샘플 데이터:', validData.slice(0, 3));
  
  validData.forEach(val => {
    const strValue = String(val).trim();
    
    // 다양한 구분자로 분리
    let choices: string[] = [];
    
    if (strValue.includes(',')) {
      choices = strValue.split(',');
    } else if (strValue.includes(';')) {
      choices = strValue.split(';');
    } else if (strValue.includes('/')) {
      choices = strValue.split('/');
    } else if (strValue.includes('、')) {
      choices = strValue.split('、');
    } else if (strValue.includes(' 및 ')) {
      choices = strValue.split(' 및 ');
    } else if (strValue.includes('그리고')) {
      choices = strValue.split('그리고');
    } else if (strValue.includes('\n')) {
      choices = strValue.split('\n');
    } else {
      choices = [strValue];
    }
    
    choices.forEach(choice => {
      const cleanChoice = choice.trim();
      if (cleanChoice && cleanChoice !== '') {
        counts[cleanChoice] = (counts[cleanChoice] || 0) + 1;
      }
    });
  });

  console.log('다중선택 - 집계 결과:', counts);

  if (Object.keys(counts).length === 0) {
    return {
      total: data.length,
      distribution: [{
        name: '응답 없음',
        value: 0,
        percentage: '0.0'
      }]
    };
  }

  return {
    total: validData.length,
    distribution: Object.entries(counts)
      .sort(([,a], [,b]) => b - a)
      .map(([key, value]) => ({
        name: key,
        value,
        percentage: (value / validData.length * 100).toFixed(1)
      }))
  };
};

const getScaleStats = (data: any[]) => {
  const validData = data.filter(val => val !== null && val !== undefined && String(val).trim() !== '');
  const numbers = validData.map(val => Number(val)).filter(num => !isNaN(num) && isFinite(num));
  
  console.log('척도형 - 원본 데이터:', data.length, '유효 데이터:', validData.length, '숫자 데이터:', numbers.length);
  
  if (numbers.length === 0) {
    return {
      total: data.length,
      average: '0',
      distribution: [{
        name: '0',
        value: 0,
        percentage: '0.0'
      }]
    };
  }
  
  const counts: Record<number, number> = {};
  numbers.forEach(num => {
    counts[num] = (counts[num] || 0) + 1;
  });

  const average = numbers.reduce((sum, num) => sum + num, 0) / numbers.length;

  return {
    total: numbers.length,
    average: average.toFixed(2),
    distribution: Object.entries(counts).map(([key, value]) => ({
      name: key,
      value,
      percentage: (value / numbers.length * 100).toFixed(1)
    })).sort((a, b) => Number(a.name) - Number(b.name))
  };
};

const getShortTextStats = (data: any[]) => {
  // 무의미한 응답 필터링 패턴
  const meaninglessPatterns = [
    '없음', '없다', '없어요', '없습니다',
    '해당없음', '해당 없음', '해당없다', 
    '모름', '모르겠음', '모르겠습니다',
    'x', 'X', '-', '.',
    'no', 'none', 'n/a', 'na',
    '특별히', '특히', '딱히',
    '아니오', '아니요', '아님'
  ];
  
  // 일반적인 한국어 조사 패턴
  const particlePatterns = [
    /[은는이가을를의에와과도만](서|요|는|다|라)?$/,
    /에서$/,
    /부터$/,
    /까지$/,
    /로$/,
    /으로$/,
    /께서$/,
    /한테$/,
    /보다$/,
    /처럼$/,
    /마저$/,
    /조차$/,
    /밖에$/,
    /같이$/
  ];
  
  // 무의미한 응답 제외
  const filteredData = data.filter(val => {
    const strVal = String(val).trim().toLowerCase();
    // 빈 값이나 짧은 값 제외
    if (!strVal || strVal.length <= 1) return false;
    // 무의미한 패턴 제외
    return !meaninglessPatterns.some(pattern => 
      strVal === pattern.toLowerCase() || 
      strVal.startsWith(pattern.toLowerCase())
    );
  });

  const wordCounts: Record<string, number> = {};
  
  filteredData.forEach(val => {
    const words = String(val)
      .replace(/[^\w\s가-힣]/g, ' ')
      .split(/\s+/)
      .map(word => word.trim())
      .filter(word => {
        // 한글자 단어 제거 (조사 포함)
        if (word.length <= 1) return false;
        // 무의미한 단어 제외
        if (meaninglessPatterns.some(pattern => 
          word.toLowerCase() === pattern.toLowerCase()
        )) return false;
        return true;
      })
      .map(word => {
        // 조사 제거하여 명사 추출
        let noun = word;
        for (const pattern of particlePatterns) {
          noun = noun.replace(pattern, '');
        }
        return noun;
      })
      .filter(word => word.length >= 2); // 조사 제거 후 다시 길이 체크
    
    words.forEach(word => {
      const lowerWord = word.toLowerCase();
      wordCounts[lowerWord] = (wordCounts[lowerWord] || 0) + 1;
    });
  });

  const sortedWords = Object.entries(wordCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 50);

  return {
    total: filteredData.length, // 필터링된 데이터 기준
    totalWords: Object.keys(wordCounts).length,
    topWords: sortedWords.map(([word, count]) => ({
      text: word,
      value: count
    }))
  };
};

const getLongTextStats = (data: any[]) => {
  const totalLength = data.reduce((sum, val) => sum + String(val).length, 0);
  const avgLength = totalLength / data.length;

  return {
    total: data.length,
    averageLength: Math.round(avgLength),
    summary: "AI 요약 기능을 위해 별도 API가 필요합니다."
  };
};