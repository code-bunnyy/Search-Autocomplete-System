'use client';

import { useLogStore } from "@/store/logStore";
import React from 'react';
import { successFailureChartObject } from "@/types/successFailureChartObject";
import SuccessFailureChart from "./SuccessFailureChart";
import { motion } from "motion/react";
import { maxLogs } from "@/store/logStore";

export default function RequestLogChartSection() {
    const logs = useLogStore((store) => store.logs);

    const completedLogs = [...logs].reverse()
        .filter((log) =>
            (log.status === "success" || log.status === "failed")
            && log.response_time_ms !== undefined
        );

    const data: successFailureChartObject[] = completedLogs
        .map((log) => ({
            requestId: log.id,
            time: log.timestamp,
            success: log.status === "success" ? log.response_time_ms : null,
            failed: log.status === "failed" ? log.response_time_ms : null,
        }));

    const successfulTimes = completedLogs
        .filter((log) => log.status === "success")
        .map((log) => log.response_time_ms!);
    const averageSuccessTime = successfulTimes.length
        ? Math.round(successfulTimes.reduce((sum, time) => sum + time, 0) / successfulTimes.length)
        : null;
    const failedRequests = completedLogs.filter((log) => log.status === "failed").length;

    return (
        <motion.div
            className="@container grid grid-rows-15 gap-[1cqi] p-[1cqi]
                        mt-17 w-full aspect-10/6 bg-gray-100 rounded-[1cqi] overflow-hidden"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.5, ease: "easeInOut" }}
        >
            <div className="row-start-1 row-end-4 flex items-center gap-[1.5cqi] px-[3cqi] text-[1.5cqi]">
                <div className="text-[1.65cqi] mr-auto whitespace-nowrap">
                    <p className="font-semibold text-gray-800">Response performance 
                        <span className="m-2">
                            (Last {maxLogs} request)
                        </span>
                    </p>
                    <p className="text-gray-500">Live timings from completed requests</p>
                </div>
                <span className="h-[3cqi] w-px bg-gray-300/70" />
                <div className="whitespace-nowrap">
                    <p className="text-gray-500">Avg. response time (successful req)</p>
                    <p className="text-[1.9cqi] font-semibold text-gray-800">{averageSuccessTime ?? '-'}{averageSuccessTime !== null && ' ms'}</p>
                </div>
                <span className="h-[3cqi] w-px bg-gray-300/70" />
                <div className="whitespace-nowrap">
                    <p className="text-gray-500">Successful requests</p>
                    <p className="text-[1.9cqi] font-semibold text-green-600">{successfulTimes.length || '-'}</p>
                </div>
                <span className="h-[3cqi] w-px bg-gray-300/70" />
                <div className="whitespace-nowrap">
                    <p className="text-gray-500">Failed requests</p>
                    <p className="text-[1.9cqi] font-semibold text-red-500">{completedLogs.length ? failedRequests : '-'}</p>
                </div>
            </div>

            <div
                className="[&_*:focus]:outline-none row-start-4 row-end-16 bg-white rounded-[1cqi]
                            shadow-[0_0_10px_rgba(0,0,0,0.09)]"
            >
                <SuccessFailureChart
                    data={data}
                />
            </div>
        </motion.div>
    )
}
