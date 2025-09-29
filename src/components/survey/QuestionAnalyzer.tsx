export interface QuestionType {
  type: 'single-choice' | 'multiple-choice' | 'scale' | 'short-text' | 'long-text';
  column: string;
  label: string;
  data: any[];
}

export const analyzeQuestions = (data: any[]): QuestionType[] => {
  if (!data || data.length === 0) return [];

  const questions: QuestionType[] = [];
  const columns = Object.keys(data[0]);

  columns.forEach(column => {
    // Skip ID columns
    if (column.toLowerCase().includes('id') || column.toLowerCase().includes('번호')) {
      return;
    }

    const values = data.map(row => row[column]).filter(val => val !== null && val !== undefined && val !== '');
    
    if (values.length === 0) return;

    const uniqueValues = new Set(values);
    const avgLength = values.reduce((sum, val) => sum + String(val).length, 0) / values.length;
    
    let questionType: QuestionType['type'];

    // Long text detection (average length > 50 characters)
    if (avgLength > 50) {
      questionType = 'long-text';
    }
    // Scale detection (numbers 1-10 or similar patterns)
    else if (isScaleQuestion(values)) {
      questionType = 'scale';
    }
    // Multiple choice detection (comma-separated values)
    else if (hasMultipleChoices(values)) {
      questionType = 'multiple-choice';
    }
    // Short text detection (unique values > 80% of total)
    else if (uniqueValues.size / values.length > 0.8 && avgLength > 5) {
      questionType = 'short-text';
    }
    // Single choice (limited unique values)
    else {
      questionType = 'single-choice';
    }

    questions.push({
      type: questionType,
      column,
      label: column,
      data: values
    });
  });

  return questions;
};

const isScaleQuestion = (values: any[]): boolean => {
  const numericValues = values.filter(val => !isNaN(Number(val)));
  if (numericValues.length < values.length * 0.8) return false;

  const numbers = numericValues.map(val => Number(val));
  const min = Math.min(...numbers);
  const max = Math.max(...numbers);
  
  // Scale questions typically have a range of 3-10 and start from 1 or 0
  return (max - min >= 2 && max - min <= 10) && (min === 0 || min === 1);
};

const hasMultipleChoices = (values: any[]): boolean => {
  return values.some(val => String(val).includes(',') || String(val).includes(';'));
};

export const getQuestionStats = (question: QuestionType) => {
  const { data, type } = question;

  switch (type) {
    case 'single-choice':
      return getSingleChoiceStats(data);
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

const getSingleChoiceStats = (data: any[]) => {
  const counts: Record<string, number> = {};
  data.forEach(val => {
    const key = String(val);
    counts[key] = (counts[key] || 0) + 1;
  });

  return {
    total: data.length,
    distribution: Object.entries(counts).map(([key, value]) => ({
      name: key,
      value,
      percentage: (value / data.length * 100).toFixed(1)
    }))
  };
};

const getMultipleChoiceStats = (data: any[]) => {
  const counts: Record<string, number> = {};
  
  data.forEach(val => {
    const choices = String(val).split(/[,;]/).map(choice => choice.trim());
    choices.forEach(choice => {
      if (choice) {
        counts[choice] = (counts[choice] || 0) + 1;
      }
    });
  });

  return {
    total: data.length,
    distribution: Object.entries(counts).map(([key, value]) => ({
      name: key,
      value,
      percentage: (value / data.length * 100).toFixed(1)
    }))
  };
};

const getScaleStats = (data: any[]) => {
  const numbers = data.map(val => Number(val)).filter(num => !isNaN(num));
  const counts: Record<number, number> = {};
  
  numbers.forEach(num => {
    counts[num] = (counts[num] || 0) + 1;
  });

  const average = numbers.reduce((sum, num) => sum + num, 0) / numbers.length;

  return {
    total: data.length,
    average: average.toFixed(2),
    distribution: Object.entries(counts).map(([key, value]) => ({
      name: key,
      value,
      percentage: (value / numbers.length * 100).toFixed(1)
    })).sort((a, b) => Number(a.name) - Number(b.name))
  };
};

const getShortTextStats = (data: any[]) => {
  const wordCounts: Record<string, number> = {};
  
  data.forEach(val => {
    const words = String(val).toLowerCase()
      .replace(/[^\w\s가-힣]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 1);
    
    words.forEach(word => {
      wordCounts[word] = (wordCounts[word] || 0) + 1;
    });
  });

  const sortedWords = Object.entries(wordCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 50);

  return {
    total: data.length,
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