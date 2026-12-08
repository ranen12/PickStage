
// API 에러: 서버가 보낸 메시지와 HTTP 상태 코드를 함께 담는다.
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// Nest 에러 응답({ message: string | string[] })에서 사용자에게 보여줄 문구만 꺼낸다.
async function readErrorMessage(response: Response): Promise<string> {
  const fallback = `요청을 처리하지 못했습니다. (${response.status})`;
  const text = await response.text();

  if (!text) return fallback;

  try {
    const data = JSON.parse(text) as { message?: unknown };

    if (Array.isArray(data.message)) {
      const joined = data.message.map(String).join(', ');
      return joined || fallback;
    }
    if (typeof data.message === 'string' && data.message) {
      return data.message;
    }
    return fallback;
  } catch {
    // JSON이 아니면 본문 그대로 보여준다.
    return text;
  }
}

type ApiOptions = {
  path: string;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  file?: File;
  headers?: HeadersInit;
}

export async function apiFetch<T>({
  path,
  method = 'GET',
  body,
  file,
  headers,
}: ApiOptions): Promise<T> {

  const baseUrl = process.env.NEXT_PUBLIC_API_URL;

  if(!baseUrl) {
    throw new Error('NEXT_PUBLIC_API_URL이 설정되지 않았습니다');
  }

  const url = `${baseUrl}${path}`;
  const requestHeaders = new Headers(headers);
  let requestBody: BodyInit | undefined;

  if(file){
    const formData = new FormData();
    formData.append('file', file);

    if(body && typeof body === 'object'){
      for(const [key, value] of Object.entries(body)){
        if(value !== undefined && value !== null){
          formData.append(key, String(value));
        }
      }
    }

    requestBody = formData;
  }else if(body !== undefined){
    requestHeaders.set('Content-Type', 'application/json');
    requestBody = JSON.stringify(body);
  }

  requestHeaders.set('Accept', 'application/json');

  const response = await fetch(url, {
    method,
    headers: requestHeaders,
    body: requestBody,
    cache: 'no-store',
  });

  if(!response.ok){
    throw new ApiError(await readErrorMessage(response), response.status);
  }

  if(response.status === 204){
    return undefined as T;
  }

  return  (await response.json()) as T;
  
}

