'use client';

import React from 'react';
import { successFailureChartObject } from '@/types/successFailureChartObject';
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
} from "recharts";


export default function SuccessFailureChart({ data }: { data: successFailureChartObject[] }) {
    return (
        <ResponsiveContainer>
            <AreaChart data={data} accessibilityLayer={false}>
                <defs>
                    <linearGradient id="successFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#22c55e" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="#22c55e" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="failedFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ef4444" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                </defs>

                <CartesianGrid vertical={false} stroke="#e5e7eb" />
                <XAxis
                    dataKey="time"
                    type="number"
                    scale="time"
                    domain={['dataMin', 'dataMax']}
                    tickLine={false}
                    axisLine={false}
                    fontSize={11}
                    minTickGap={60}
                    tickCount={5}
                    tickFormatter={(time) =>
                        new Date(time).toLocaleTimeString("en-IN", {
                            hour: "numeric",
                            minute: "2-digit",
                            second: "2-digit",
                        })
                    }
                />
                <YAxis
                    unit="ms"
                    tickLine={false}
                    tickCount={5}
                    axisLine={false}
                    fontSize={11}
                />

                <Tooltip
                    contentStyle={{
                        backgroundColor: "#000",
                        border: "1px solid #e5e7eb",
                        borderRadius: "8px",
                        fontSize: "12px",
                        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                    }}
                    formatter={(value) => `${value} ms`}
                    labelStyle={{ color: "#6b7280" }}
                    itemStyle={{ padding: 0 }}
                    cursor={{ stroke: "#d1d5db" }}
                    isAnimationActive={false}
                    labelFormatter={(value) => {
                        const time = Number(value);

                        return Number.isFinite(time)
                            ? new Date(time).toLocaleString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                                hour: "numeric",
                                minute: "2-digit",
                                second: "2-digit",
                                fractionalSecondDigits: 3,
                                hour12: true,
                            })
                            : "";
                    }}
                />
                <Legend />

                <Area
                    dataKey="success"
                    name="Successful"
                    stroke="#22c55e"
                    strokeWidth={2}
                    fill="url(#successFill)"
                    connectNulls
                />
                <Area
                    dataKey="failed"
                    name="Failed"
                    stroke="#ef4444"
                    strokeWidth={2}
                    fill="url(#failedFill)"
                    connectNulls
                />
            </AreaChart>
        </ResponsiveContainer>
    )
}
