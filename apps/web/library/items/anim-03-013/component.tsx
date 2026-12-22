import { cn } from "@/lib/utils";

import "./terminal.css";

type TerminalProps = React.ComponentProps<"span"> & {
  prompt?: string;
};

function Terminal({ className, prompt = ">", style, ...props }: TerminalProps) {
  return (
    <>
      <span
        role="status"
        className={cn(
          "inline-flex items-center gap-[0.25em] font-mono",
          className,
        )}
        style={style}
        {...props}
      >
        <span aria-hidden="true">{prompt}</span>
        <span
          aria-hidden="true"
          className="loading-ui-terminal-cursor inline-block w-[0.5em] bg-current"
          style={{ height: "1em" }}
        />
        <span className="sr-only">Loading</span>
      </span>
    </>
  );
}

export { Terminal };
