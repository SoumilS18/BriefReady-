const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

async function parseErrorResponse(response) {
  try {
    const data = await response.json();
    if (typeof data?.detail === 'string') return data.detail;
    if (Array.isArray(data?.detail) && data.detail[0]?.msg) {
      return data.detail[0].msg;
    }
  } catch {
    // Ignore JSON parsing errors and fall through to generic status message.
  }

  if (response.status >= 500) {
    return 'The server encountered an error while processing your request. Please try again.';
  }
  return response.statusText || `Request failed (${response.status})`;
}

async function safeFetch(url, options) {
  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new Error(
      'Unable to reach the BriefReady server. Please check your connection and make sure the backend is running.'
    );
  }

  if (!response.ok) {
    throw new Error(await parseErrorResponse(response));
  }
  return response.json();
}

export function fetchHealth() {
  return safeFetch(`${API_BASE}/api/health`);
}

export function analyzeText(text) {
  return safeFetch(`${API_BASE}/api/briefs/analyze-text`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
}

export function analyzeImage(file) {
  const formData = new FormData();
  formData.append('file', file);
  return safeFetch(`${API_BASE}/api/briefs/analyze-image`, {
    method: 'POST',
    body: formData,
  });
}

export function analyzeDocument(file) {
  const formData = new FormData();
  formData.append('file', file);
  return safeFetch(`${API_BASE}/api/briefs/analyze-document`, {
    method: 'POST',
    body: formData,
  });
}

export async function downloadBriefDocx(brief) {
  let response;
  try {
    response = await fetch(`${API_BASE}/api/briefs/export-docx`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(brief),
    });
  } catch {
    throw new Error(
      'Unable to reach the BriefReady server to generate the Word document. Please try again.'
    );
  }

  if (!response.ok) {
    throw new Error(await parseErrorResponse(response));
  }

  const blob = await response.blob();
  const disposition = response.headers.get('Content-Disposition') || '';
  const match = disposition.match(/filename="?([^"]+)"?/i);
  const filename = match?.[1] || 'project-brief.docx';

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
