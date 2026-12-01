export type successFailureChartObject = {
    requestId: string;
    time: number;
    success: number | null | undefined;
    failed: number | null | undefined;
}