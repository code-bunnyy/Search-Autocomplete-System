'use client';

import React from 'react';
import { motion } from "motion/react";

export default function HeroSectionTitle() {
    return (
        <div className='flex flex-col gap-1.5 text-white'>
            <motion.div
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
                className='uppercase text-[0.6rem] text-[#ace76d] bg-[#3e5424] 
                            w-max px-1.5 py-1 font-semibold rounded-[0.15rem] '
            >
                In-Memory search engine
            </motion.div>

            <motion.div
                className='text-[1.7rem] font-semibold'
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, delay: 0.1, ease: "easeInOut" }}
            >
                Search Autocomplete System
            </motion.div>

            <motion.div 
                className='text-xs text-gray-400'
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, delay: 0.2, ease: "easeInOut"}}
            >
                Fast in-memory search suggestions powered by Trie, lookup table, and LFU cache.
            </motion.div>
        </div>
    )
}
