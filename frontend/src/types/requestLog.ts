export type RequestLog = {
    id: string;
    timestamp: number;
    query: string;
    status: "loading" | "success" | "failed" | "cancelled";
    response_time_ms?: number;
    suggestions?: string[];
    error?: string;
}