import * as React from "react"
import { cn } from "@root/lib/utils"

import { FloatingTextareaProps } from '@root/interfaces'

const FloatingTextarea = React.forwardRef<HTMLTextAreaElement, FloatingTextareaProps>(
  ({ className, label, id, ...props }, ref) => {
    const defaultId = React.useId()
    const textareaId = id ?? defaultId

    return (
      <div className="group relative">
        <textarea
          ref={ref}
          id={textareaId}
          className={cn(
            "peer flex min-h-[100px] w-full rounded-2xl border border-slate-200 bg-white px-3 py-6 text-sm placeholder:text-transparent focus-visible:outline-none focus-visible:border-slate-900 focus-visible:ring-3 focus-visible:ring-slate-900/10 dark:border-slate-800 dark:bg-slate-950 dark:focus-visible:border-white dark:focus-visible:ring-white/20 disabled:cursor-not-allowed disabled:opacity-50 font-semibold transition-all resize-none",
            className
          )}
          placeholder={label}
          {...props}
        />
        <label
          htmlFor={textareaId}
          className={cn(
            "pointer-events-none absolute left-3 top-5 text-sm text-slate-400 transition-all duration-200 origin-left",
            "peer-focus:top-2 peer-focus:scale-[0.85] peer-focus:text-slate-900 dark:peer-focus:text-white",
            "peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:scale-[0.85]",
            className?.includes("pl-10") && "left-10"
          )}
        >
          {label}
        </label>
      </div>
    )
  }
)
FloatingTextarea.displayName = "FloatingTextarea"

export { FloatingTextarea }
