"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { TerminalIcon, X, Copy, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

interface TerminalProps {
  onClose?: () => void
}

export function Terminal({ onClose }: TerminalProps) {
  const [history, setHistory] = useState<Array<{ input: string; output: string; timestamp: Date }>>([])
  const [input, setInput] = useState("")
  const [workingDir, setWorkingDir] = useState("~")
  const inputRef = useRef<HTMLInputElement>(null)
  const outputRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight
    }
  }, [history])

  const executeCommand = (cmd: string) => {
    const trimmed = cmd.trim()
    let output = ""

    if (!trimmed) {
      return
    }

    // Simulate basic commands
    if (trimmed === "clear") {
      setHistory([])
      return
    } else if (trimmed === "help") {
      output = `Available commands:
  help      - Show this help message
  clear     - Clear terminal
  pwd       - Print working directory
  ls        - List directory contents
  echo      - Echo text
  python    - Run Python (simulated)
  node      - Run Node.js (simulated)
  git       - Git commands (simulated)`
    } else if (trimmed === "pwd") {
      output = `/home/user${workingDir === "~" ? "" : workingDir}`
    } else if (trimmed === "ls" || trimmed.startsWith("ls ")) {
      output = "prompts/  exports/  models/  README.md"
    } else if (trimmed.startsWith("echo ")) {
      output = trimmed.slice(5)
    } else if (trimmed.startsWith("python ") || trimmed === "python") {
      output = "Python 3.11.0 (simulated)\n>>> Ready for Python commands"
    } else if (trimmed.startsWith("node ") || trimmed === "node") {
      output = "Node.js v20.0.0 (simulated)\n> Ready for Node.js commands"
    } else if (trimmed.startsWith("git ")) {
      output = "Git command executed (simulated)"
    } else {
      output = `Command not found: ${trimmed}\nType 'help' for available commands`
    }

    setHistory((prev) => [
      ...prev,
      {
        input: trimmed,
        output,
        timestamp: new Date(),
      },
    ])
    setInput("")
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      executeCommand(input)
    }
  }

  const copyOutput = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success("Copied to clipboard!")
  }

  return (
    <div className="neomorph rounded-2xl overflow-hidden h-[500px] flex flex-col">
      {/* Terminal Header */}
      <div className="neomorph-inset px-4 py-3 flex items-center justify-between border-b border-border/30">
        <div className="flex items-center gap-2">
          <TerminalIcon className="w-4 h-4 text-primary" />
          <span className="font-mono text-sm text-foreground">terminal@asterdex</span>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setHistory([])} title="Clear terminal">
            <Trash2 className="w-3 h-3" />
          </Button>
          {onClose && (
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
              <X className="w-3 h-3" />
            </Button>
          )}
        </div>
      </div>

      {/* Terminal Output */}
      <div
        ref={outputRef}
        className="flex-1 bg-background/50 p-4 overflow-y-auto font-mono text-sm space-y-2 scrollbar-thin"
      >
        <div className="text-muted-foreground mb-4">
          AsterDex Terminal v1.0.0
          <br />
          Type 'help' for available commands
        </div>

        {history.map((entry, idx) => (
          <div key={idx} className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-primary">$</span>
              <span className="text-foreground">{entry.input}</span>
            </div>
            {entry.output && (
              <div className="relative group">
                <pre className="text-muted-foreground whitespace-pre-wrap pl-4">{entry.output}</pre>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-0 right-0 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => copyOutput(entry.output)}
                >
                  <Copy className="w-3 h-3" />
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Terminal Input */}
      <div className="neomorph-inset px-4 py-3 flex items-center gap-2 border-t border-border/30">
        <span className="text-primary font-mono">$</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a command..."
          className="flex-1 bg-transparent font-mono text-sm text-foreground outline-none placeholder:text-muted-foreground"
          autoFocus
        />
      </div>
    </div>
  )
}
