export type ScoreColor = 'red' | 'orange' | 'yellow' | 'lightblue' | 'green';
export type ReliabilityLevel = 'HIGH' | 'MEDIUM' | 'LOW' | 'UNCERTAIN';

export interface SentenceResult {
  sentence_id: number;
  paragraph_id: number;
  text: string;
  start_char: number;
  end_char: number;
  word_count: number;
  human_score: number;
  ai_score: number;
  classification: string;
  color: ScoreColor;
  signals: string[];
  reliability: ReliabilityLevel;
}

export interface ParagraphResult {
  paragraph_id: number;
  text: string;
  start_char: number;
  end_char: number;
  sentence_count: number;
  word_count: number;
  human_score: number;
  ai_score: number;
  classification: string;
  color: ScoreColor;
  signals: string[];
  reliability: ReliabilityLevel;
}

export interface RepeatedPhrase {
  phrase: string;
  count: number;
}

export interface StatisticalMetrics {
  word_count: number;
  unique_words: number;
  vocabulary_diversity: number;
  avg_sentence_length: number;
  median_sentence_length: number;
  sentence_length_std_dev: number;
  burstiness_score: number;
  repeated_bigrams_count: number;
  repeated_trigrams_count: number;
  top_repeated_phrases: RepeatedPhrase[];
  punctuation_distribution: Record<string, number>;
  function_word_ratio: number;
  content_word_ratio: number;
}

export interface LinguisticMetrics {
  pos_distribution: Record<string, number>;
  passive_voice_ratio: number;
  clause_complexity_score: number;
  transition_word_density: number;
  syntax_repetition_index: number;
}

export interface DetectionResponse {
  id: string;
  timestamp: string;
  human_score: number;
  ai_score: number;
  classification: string;
  color: ScoreColor;
  reliability: ReliabilityLevel;
  reliability_reasons: string[];
  word_count: number;
  sentence_count: number;
  paragraph_count: number;
  language: string;
  model_version: string;
  processing_time_ms: number;
  sentences: SentenceResult[];
  paragraphs: ParagraphResult[];
  statistics: StatisticalMetrics;
  linguistic: LinguisticMetrics;
  limitations_disclaimer: string;
}

export interface FileExtractResponse {
  filename: string;
  file_type: string;
  file_size_bytes: number;
  word_count: number;
  char_count: number;
  text: string;
  is_valid: boolean;
  error_message: string | null;
}
