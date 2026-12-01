"use client";

import React from 'react';
import { useLogStore } from '@/store/logStore';

export default function RequestsLogSections() {

    const logs = useLogStore((s) => s.logs)

    return (
        <div className='flex flex-col h-screen bg-white'>
            <div className='bg-[#EEEEEE] px-4 py-2 text-[0.8rem] font-semibold'>
                {">_ Request log"}
            </div>

            <div className='flex flex-col gap-7 h-full p-4 overflow-y-auto'>
                {logs.map((log, index) => (
                    <div
                        className={`text-xs border border-black/40 rounded-[0.4rem]
                            `}
                        key={`request-log-section-log-index-${index}-logid-${log.id}`}
                    >
                        <div className='flex items-center justify-between'>
                            <div className='relative -top-3.5 left-2 bg-white text-[0.7rem] 
                                            font-semibold text-gray-500/90 px-1'>
                                Request id : {log.id}
                            </div>
                            <div className={`mr-4 px-4 py-1.5 rounded-b-[0.4rem] font-semibold text-white
                                ${log.status === 'success' ? "bg-green-600 " :
                                    log.status === "failed" ? "bg-red-600" :
                                        log.status === "cancelled" ? 'bg-gray-600' :
                                            log.status === "loading" ? 'bg-blue-600' : ''
                                }`}
                            >
                                {log.status}
                            </div>
                        </div>

                        <div className='flex flex-col gap-2 px-3'>
                            <div className='flex items-center gap-2'>
                                <p className='text-gray-500 text-[0.7rem]'>Query:</p>
                                <p className='font-semibold'>{log.query}</p>
                            </div>

                            <div className='flex items-center gap-2'>
                                <p className='text-gray-500 text-[0.7rem]'>Response time (ms):</p>
                                <p className='font-semibold'>{log.response_time_ms ?? '-'} ms</p>
                            </div>

                            {log.status === "success" && (
                                <span className='inline-flex flex-wrap gap-2'>
                                    <p className='text-gray-500 text-[0.7rem]'>Suggestions:</p>
                                    {
                                        log.suggestions?.map((suggestion, suggetionIndex) => (
                                            <p
                                                className='bg-gray-200 px-1 py-0.5 text-[0.65rem] rounded-[0.26rem]'
                                                key={`request-log-section-logid-${log.id}-suggestion-number-${suggetionIndex}`}
                                            >
                                                {suggestion}
                                            </p>
                                        ))
                                    }
                                </span>
                            )}

                            {log.status === "failed" && (
                                <div className='flex items-center gap-2'>
                                    <p className='text-gray-500 text-[0.7rem]'>Error Message:</p>
                                    <p
                                        title={log.error}
                                        className='font-semibold text-red-600 wrap-break-word line-clamp-2 min-w-0'
                                    >
                                        {log.error}
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className='flex flex-row-reverse text-gray-500 font-medium text-[0.6rem] 
                                        p-1.5 mt-3'
                        >
                            <p>
                                {
                                    new Date(log.timestamp).toLocaleString("en-IN", {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric",
                                        hour: "numeric",
                                        minute: "2-digit",
                                        second: "2-digit",
                                        hour12: true,
                                    })
                                }
                            </p>
                        </div>
                    </div>
                ))}
            </div>

        </div>
    )
}
