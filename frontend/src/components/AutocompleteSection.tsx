'use client';

import React, { ChangeEvent, useState, useEffect } from 'react';
import { Suggestion } from '@/types/suggestions';
import { HiArrowTurnDownLeft } from "react-icons/hi2";
import { useLogStore } from '@/store/logStore';
import { nanoid } from 'nanoid';
import { motion } from 'motion/react';

const generateRequestId = () => `${Date.now()}-${nanoid(4)}`;

export default function AutocompleteSection() {

    const [searchBoxValue, setSearchBoxValue] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [isInputBoxFocused, setIsInputBoxFocused] = useState(false);


    const addLog = useLogStore((store) => store.addLog);
    const updateLog = useLogStore((store) => store.updateLog);

    const handleSearchTextChange = (event: ChangeEvent<HTMLInputElement>) => {
        const formattedValue = event.target.value
            .replace(/[^\x20-\x7E]/g, "")
            .trimStart();
        setSearchBoxValue(formattedValue);
    }

    const handleTermSelection = (selectedTerm: string = '') => {
        const trimmedTerm = selectedTerm.trim();
        if (trimmedTerm.length <= 0) return;

        const suggested_terms = suggestions.map((suggestion: Suggestion) => suggestion.term);

        fetch(`${process.env.NEXT_PUBLIC_DATA_GATHERING_SERVER_URL}/api/data-gathering`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ suggested_terms, selected_term: trimmedTerm }),
            keepalive: true,
        }).catch(() => { });

        setSearchBoxValue('');
        setSuggestions([]);
    }

    useEffect(() => {
        const url = `${process.env.NEXT_PUBLIC_READ_SERVER_URL}/api/query?prefix=a`;
        const ping = () => fetch(url).catch(() => { });
        ping();
        const id = setInterval(ping, 30000);
        return () => clearInterval(id);
    }, []);

    useEffect(() => {
        if (!searchBoxValue) {
            setSuggestions([]);
            return;
        }

        const controller = new AbortController();

        const fetchSuggestions = async () => {
            const requestId = generateRequestId();

            const url = `${process.env.NEXT_PUBLIC_READ_SERVER_URL}/api/query?prefix=${encodeURIComponent(searchBoxValue)}`;
            const start = performance.now();

            try {

                const fetchPromise = fetch(url, { signal: controller.signal });

                addLog({ id: requestId, timestamp: Date.now(), query: searchBoxValue, status: "loading" });

                const response = await fetchPromise;

                if (!response.ok) {
                    throw new Error(`Server error: ${response.status}`);
                }

                const responsedData = await response.json();
                const elapsed = Math.round(performance.now() - start);

                const newSuggestions = responsedData.suggestions ?? [];
                setSuggestions(newSuggestions);

                updateLog(requestId, {
                    status: "success",
                    response_time_ms: elapsed,
                    suggestions: newSuggestions.map((s: Suggestion) => s.term),
                });
            } catch (error) {
                const elapsed = Math.round(performance.now() - start);
                if (error instanceof DOMException && error.name === "AbortError") {
                    updateLog(requestId, { status: "cancelled" });
                } else {
                    console.log("Error occured while fetching the suggestions", error);
                    updateLog(requestId, {
                        status: "failed",
                        response_time_ms: elapsed,
                        error: error instanceof Error ? error.message : "Unknown error",
                    });
                }
            }
        };

        const timer = setTimeout(fetchSuggestions, 200);

        return () => {
            clearTimeout(timer);
            controller.abort();
        }
    }, [searchBoxValue, addLog, updateLog]);


    return (
        <div className='text-white mt-10 flex flex-col'>
            <motion.div
                className='text-gray-300 text-[0.82rem]'
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, delay: 0.3, ease: "easeInOut" }}
            >
                Have something in mind? Start typing...
            </motion.div>

            <motion.div
                className='w-full flex mt-4'
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, delay: 0.4, ease: "easeInOut" }}
            >
                <div className='relative w-full max-w-150 border-l border-y border-gray-500/60 rounded-l-[0.4rem]'>
                    <input
                        className='h-9 w-full text-gray-300
                                    focus:outline-none focus:ring-0 px-3.5 text-sm'
                        value={searchBoxValue}
                        onChange={handleSearchTextChange}
                        type="text"
                        onFocus={() => setIsInputBoxFocused(true)}
                        onBlur={() => setIsInputBoxFocused(false)}
                        placeholder='Try "where vikings landed"'
                    />

                    {isInputBoxFocused && suggestions?.length > 0 ?
                        (
                            <div
                                className='bg-black/90 py-2 absolute z-5 top-11 w-full
                                    rounded-[0.4rem] border border-white/10'
                                onMouseDown={(e) => e.preventDefault()}
                            >
                                {
                                    suggestions.map((suggestion: Suggestion, index: number) => (
                                        <div
                                            className='group flex items-center justify-between
                                            hover:bg-gray-600/25 py-1.5 px-3 cursor-pointer'
                                            key={`suggested-text-number-${index}`}

                                            onClick={() => { handleTermSelection(suggestion.term) }}
                                        >
                                            <div className='text-sm'>
                                                {suggestion.term}
                                            </div>

                                            <div
                                                className='hidden group-hover:flex gap-2 items-center
                                                    text-xs text-gray-600'
                                            >
                                                <div>select</div>
                                                <HiArrowTurnDownLeft />
                                            </div>
                                        </div>
                                    ))
                                }
                            </div>
                        )

                        : null
                    }
                </div>

                <div
                    className='h-10 flex items-center justify-center px-6 bg-gray-500/60
                                text-sm rounded-r-[0.4rem] cursor-pointer'
                    onClick={() => { handleTermSelection(searchBoxValue) }}
                >
                    Select
                </div>
            </motion.div>
        </div>
    )
}
