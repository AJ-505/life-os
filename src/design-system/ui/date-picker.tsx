import { useState } from 'react'
import { format } from 'date-fns/format'
import { CalendarIcon } from 'lucide-react'

import { cn } from '#/design-system/utils.ts'
import { Button } from '#/design-system/ui/button.tsx'
import { Calendar } from '#/design-system/ui/calendar.tsx'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '#/design-system/ui/popover.tsx'

function DatePicker({
  value,
  onChange,
  placeholder,
  clearLabel,
  className,
}: {
  value: Date | null
  onChange: (next: Date | null) => void
  placeholder: string
  clearLabel: string
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const choose = (next: Date | null) => {
    setOpen(false)
    onChange(next)
  }
  return (
    <Popover modal open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn(
            'w-[9.5rem] justify-start gap-2 font-mono text-xs',
            !value && 'text-muted-foreground',
            className,
          )}
        >
          <CalendarIcon className="size-3.5" />
          {value ? format(value, 'd MMM yyyy') : placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-auto p-0"
        align="start"
        side="bottom"
        sideOffset={4}
        collisionPadding={12}
      >
        <Calendar
          mode="single"
          selected={value ?? undefined}
          onSelect={(day) => choose(day ?? null)}
        />
        <div className="border-t p-2">
          <Button
            variant="ghost"
            size="sm"
            className="w-full"
            disabled={!value}
            onClick={() => choose(null)}
          >
            {clearLabel}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export { DatePicker }
