// API response types matching the Go backend

export interface Statistics {
  totalCommits: number;
  activeDays: number;
  currentStreak: number;
  longestStreak: number;
}

export interface RepositoryInfo {
  name: string;
  path: string;
  commits: number;
  activeDays: number;
  lastActivity: string;
}

export interface DayDetail {
  date: string;
  count: number;
  repositories: string[];
}

export interface AnalysisResponse {
  repositories: number;
  statistics: Statistics;
  contributions: Record<string, number>;
  repoList: RepositoryInfo[];
  dayDetails: Record<string, DayDetail>;
}

export interface ErrorResponse {
  error: string;
  message: string;
}

export type TimePeriod = "7D" | "30D" | "3M" | "6M" | "1Y" | "ALL";
