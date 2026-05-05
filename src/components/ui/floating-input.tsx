import * as React from "react"
import { cn } from "@root/lib/utils"
import { Input } from "./input"

import { FloatingInputProps } from '@root/interfaces'

const FloatingInput = React.forwardRef<HTMLInputElement, FloatingInputProps>(
  ({ className, label, id, ...props }, ref) => {
    const defaultId = React.useId()
    const inputId = id ?? defaultId

    return (
      <div className="group relative">
        <Input
          ref={ref}
          id={inputId}
          className={cn(
            "peer h-14 pt-4 placeholder:text-transparent focus:placeholder:text-transparent",
            className
          )}
          placeholder={label}
          {...props}
        />
        <label
          htmlFor={inputId}
          className={cn(
            "pointer-events-none absolute left-3 top-4 text-sm text-slate-400 transition-all duration-200 origin-left",
            "peer-focus:top-1.5 peer-focus:scale-[0.85] peer-focus:text-slate-900 dark:peer-focus:text-white",
            "peer-[:not(:placeholder-shown)]:top-1.5 peer-[:not(:placeholder-shown)]:scale-[0.85]",
            // If there's an icon (like pl-10 or pl-16), we need to adjust the label position
            className?.includes("pl-10") && "left-10",
            className?.includes("pl-16") && "left-16"
          )}
        >
          {label}
        </label>
      </div>
    )
  }
)
FloatingInput.displayName = "FloatingInput"

export { FloatingInput }
