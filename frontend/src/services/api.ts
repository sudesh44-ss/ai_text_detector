import { DetectionResponse, FileExtractResponse } from '@/types/detection';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export async function detectText(text: string): Promise<DetectionResponse> {
  const response = await fetch(`${API_BASE_URL}/detect`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ detail: 'Analysis failed' }));
    throw new Error(errorData.detail || `Server error: ${response.status}`);
  }

  return response.json();
}

export async function extractFile(file: File): Promise<FileExtractResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE_URL}/files/extract`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ detail: 'File extraction failed' }));
    throw new Error(errorData.detail || `File extraction error: ${response.status}`);
  }

  return response.json();
}

export async function checkApiHealth() {
  const response = await fetch(`${API_BASE_URL}/health`);
  return response.json();
}
