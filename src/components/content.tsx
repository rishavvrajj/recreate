'use client';

import ModeToggle from '@/components/mode-toggle';
import {motion} from 'motion/react'; 

export default function Content() {
    return (
        <div className='h-screen w-full bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center transition-colors duration-300'>
            <div className='fixed right-5 top-5'>
                <ModeToggle />
            </div>
            <motion.button className='group hover:cursor-pointer relative text-neutral-700 dark:text-neutral-200 px-12 py-4 rounded-lg bg-white dark:bg-neutral-900 shadow-[0_8px_18px_-10px_rgba(15,23,42,0.38),0_2px_5px_-2px_rgba(15,23,42,0.18),inset_0_1px_0_rgba(255,255,255,0.9),inset_0_-1px_3px_rgba(15,23,42,0.05)] dark:shadow-[0_10px_22px_-12px_rgba(0,0,0,0.95),0_3px_8px_-4px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.07),inset_0_-1px_3px_rgba(0,0,0,0.25)] transition-[box-shadow,background-color] duration-300 hover:shadow-[0_16px_28px_-14px_rgba(6,182,212,0.58),0_8px_18px_-10px_rgba(15,23,42,0.32),inset_0_1px_0_rgba(255,255,255,0.95)] dark:hover:shadow-[0_18px_30px_-16px_rgba(34,211,238,0.32),0_10px_24px_-12px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.1)] active:shadow-[0_3px_8px_-5px_rgba(15,23,42,0.38),inset_0_2px_6px_rgba(15,23,42,0.08)] dark:active:shadow-[0_4px_10px_-6px_rgba(0,0,0,0.9),inset_0_2px_6px_rgba(0,0,0,0.42)]'>
                Subscribe
                <span className='absolute inset-x-0 bottom-0 bg-gradient-to-r from-transparent via-cyan-500 to-transparent h-px w-3/4 mx-auto'></span>
                <span className='absolute group-hover:opacity-100 opacity-0 transition-all duration-300 inset-x-0 bottom-0 bg-gradient-to-r from-transparent via-cyan-500 to-transparent h-[4px] w-3/4 mx-auto blur-xs'></span>
            </motion.button>
        </div>
    )
}