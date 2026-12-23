'use client'

import { cn } from '@/lib/utils'
import { LayoutDashboard, LayoutTemplate, Plus, Shapes, Sparkles, X } from 'lucide-react'
import Image from 'next/image'
import { motion, AnimatePresence } from 'motion/react'
import { useState } from 'react'

const resources = [
    {
        title: 'Website Templates',
        description: 'Production-ready layouts for new projects',
        icon: LayoutTemplate,
    },
    {
        title: 'Motion Library',
        description: 'Smooth animations and interaction patterns',
        icon: Sparkles,
    },
    {
        title: 'Dashboard UI',
        description: 'Flexible panels for modern applications',
        icon: LayoutDashboard,
    },
    {
        title: 'Icon Collection',
        description: 'Clean symbols for everyday interfaces',
        icon: Shapes,
    },
]

export default function Card() {
    const [open, setOpen] = useState(true);
    return (
        <>
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{
                            opacity: 0,
                            scale: 0,
                            filter: 'blur(10px)'
                        }}
                        animate={{
                            opacity: 1,
                            scale: 1,
                            filter: 'blur(0px)'
                        }}
                        exit={{
                            opacity: 0,
                            scale: 0.98,
                            filter: 'blur(10px)'
                        }}
                        transition={{
                            duration: 0.5,
                            ease: "easeInOut",
                        }}
                        className={cn(
                            'flex h-[27.5rem] w-72 flex-col rounded-2xl border border-neutral-200/80 bg-white p-5 text-neutral-900 dark:border-neutral-800',
                            'shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_16px_-8px_rgba(34,42,53,0.12),0_24px_68px_-28px_rgba(47,48,55,0.22),inset_0_1px_0_rgba(255,255,255,0.9)]',
                            'transition-colors duration-300 dark:bg-neutral-900 dark:text-neutral-100',
                            'dark:shadow-[0_1px_2px_rgba(0,0,0,0.24),0_12px_24px_-12px_rgba(0,0,0,0.55),0_28px_72px_-32px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.06)]',
                        )}
                    >
                        <h2 className='text-sm font-semibold tracking-tight text-neutral-800 dark:text-neutral-100'>
                            Frontend Resource Library
                        </h2>
                        <p className='mt-2 text-[12px] text-neutral-600 dark:text-neutral-400'>
                            A handpicked collection of tools and resources for modern interfaces.
                        </p>
                        <div className='flex items-center justify-center'>
                            <button
                                onClick={() => setOpen(false)}
                                className={cn(
                                    'mt-4 flex items-center gap-8 rounded-md bg-white px-2 py-1 text-[10px] text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200',
                                    'shadow-[0_1px_1px_rgba(0,0,0,0.05),0_4px_6px_-8px_rgba(34,42,53,0.4),0_24px_68px_rgba(47,48,55,0.22),0_2px_3px_rgba(0,0,0,0.4)]',
                                )}>
                                <Image className='h-3 w-3' width={50} height={50} alt='logo' src='/logo.ico?v=2' unoptimized />
                                <span className='font-bold'>Design Studio</span>
                                <X className='h-3 w-3 text-neutral-400' />
                            </button>
                        </div>
                        <div className='relative mt-4 flex-1 rounded-lg bg-neutral-100 dark:bg-neutral-950 border border-neutral-200'>
                            <motion.div
                                initial={{
                                    opacity: 0,
                                    scale: 0.98,
                                    filter: 'blur(10px)'
                                }}
                                whileHover={{
                                    opacity: 1,
                                    scale: 1,
                                    filter: 'blur(0px)',
                                }}
                                transition={{
                                    duration: 0.3,
                                    ease: 'easeInOut',
                                }}
                                className='absolute inset-x-0 h-full w-full rounded-lg bg-white dark:bg-neutral-900'
                            >
                                {resources.map(({ title, description, icon: Icon }, index) => (
                                    <div
                                        key={title}
                                        className={cn(
                                            'flex h-14 items-center gap-3 px-4',
                                            index < resources.length - 1 && 'border-b border-neutral-200 dark:border-neutral-800',
                                        )}
                                    >
                                        <div className='flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md bg-white shadow-[0_1px_1px_rgba(0,0,0,0.05),0_4px_6px_rgba(34,42,53,0.04),0_24px_68px_rgba(47,48,55,0.05),0_2px_3px_rgba(0,0,0,0.04)] dark:bg-neutral-800 dark:shadow-[0_1px_2px_rgba(0,0,0,0.3),0_4px_8px_rgba(0,0,0,0.2)]'>
                                            <Icon className='h-4 w-4 text-neutral-600 dark:text-neutral-300' />
                                        </div>
                                        <div className='min-w-0'>
                                            <p className='text-[10px] font-bold text-neutral-700 dark:text-neutral-200'>
                                                {title}
                                            </p>
                                            <p className='mt-1 truncate text-[9px] text-neutral-400 dark:text-neutral-500'>
                                                {description}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                                <button
                                    type='button'
                                    className='flex h-12.5 w-full items-center gap-3 border-t border-neutral-200 px-4 text-neutral-600 transition-colors hover:bg-neutral-50 dark:border-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-800'
                                >
                                    <div className='flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md bg-white shadow-[0_1px_1px_rgba(0,0,0,0.05),0_4px_6px_rgba(34,42,53,0.04),0_2px_3px_rgba(0,0,0,0.04)] dark:bg-neutral-800'>
                                        <Plus className='h-4 w-4' />
                                    </div>
                                    <p className='text-[10px] font-bold'>Create Project</p>
                                </button>
                            </motion.div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    )
}
