import { AnalysisResponse, ErrorResponse } from "@/types/api";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export class ApiError extends Error {
  status: number;
  details: string;

  constructor(status: number, details: string) {
    super(details);
    this.status = status;
    this.details = details;
    this.name = "ApiError";
  }
}

export async function analyzeContributions(
  directory: string,
  email: string
): Promise<AnalysisResponse> {
  const params = new URLSearchParams();
  params.set("directory", directory);
  if (email) {
    params.set("email", email);
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE}/api/analyze?${params.toString()}`);
  } catch {
    throw new ApiError(
      0,
      "Cannot connect to the Go backend. Make sure it is running on " + API_BASE
    );
  }

  if (!response.ok) {
    let errorMessage = `Server error (${response.status})`;
    try {
      const errorData: ErrorResponse = await response.json();
      errorMessage = errorData.message || errorMessage;
    } catch {
      // response wasn't JSON
    }
    throw new ApiError(response.status, errorMessage);
  }

  const data: AnalysisResponse = await response.json();
  return data;
}
