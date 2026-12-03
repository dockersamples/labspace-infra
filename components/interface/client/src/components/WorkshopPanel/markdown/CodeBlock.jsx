import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { darcula } from "react-syntax-highlighter/dist/cjs/styles/prism";

import copy from "copy-to-clipboard";
import { useCallback } from "react";
import {
  useActiveSection,
  useRunCommand,
  useSaveFileCommand,
} from "../../../WorkshopContext";
import { CodeBlockAction } from "./CodeBlockAction";
import { useTabs } from "../../../TabContext";
import { usePrintMode } from "../../../PrintModeContext";
import "./CodeBlock.scss";

const LANGUAGE_LABELS = { dockerfile: "Dockerfile" };

function getLabel({ saveAsPath, language }) {
  if (saveAsPath) return saveAsPath;
  return LANGUAGE_LABELS[language] ?? language;
}

function getLabelIcon({ saveAsPath, language }) {
  const fileName = saveAsPath.split("/").pop();
  if (language === "dockerfile" || /^Dockerfile(\..+)?$/i.test(fileName))
    return { kind: "docker" };
  if (saveAsPath) return { kind: "symbol", name: "draft" };
  if (language === "bash") return { kind: "symbol", name: "terminal" };
  return { kind: "symbol", name: "code" };
}

export function CodeBlock({ node, inline, className, children, ...props }) {
  const { activeSection } = useActiveSection();
  const { setActiveTab } = useTabs();
  const runCommand = useRunCommand();
  const saveFileCommand = useSaveFileCommand();
  const printMode = usePrintMode();

  const match = /language-(\w+)/.exec(className || "");
  let language = match ? match[1] : "text";
  if (language === "sh" || language === "console") language = "bash";

  // These properties are populated by the codeIndexer remark plugin
  const codeIndex = node.properties.dataCodeIndex;
  const saveAsPath = node.properties.dataSaveAsPath || "";
  const canRun =
    !printMode &&
    node.properties.dataDisplayRunButton === "true" &&
    language === "bash";
  const canCopy =
    !printMode && node.properties.dataDisplayCopyButton === "true";
  const canSaveAsFile =
    !printMode && node.properties.dataDisplaySaveAsButton === "true";
  const highlightLines = node.properties.dataHighlightLines
    ? node.properties.dataHighlightLines.split(",").flatMap((s) => {
        const trimmed = s.trim();
        if (trimmed.includes("-")) {
          const [start, end] = trimmed.split("-").map((n) => parseInt(n, 10));
          return Array.from({ length: end - start + 1 }, (_, i) => start + i);
        }
        return parseInt(trimmed, 10);
      })
    : [];

  const onCopyClick = useCallback(() => {
    copy(children);
    return Promise.resolve();
  }, [children]);

  // This needs `children` as ReactMarkdown seems to re-use the component instance
  const onRunClick = useCallback(() => {
    setActiveTab("ide");
    return runCommand(activeSection.id, codeIndex);
  }, [codeIndex, activeSection]);

  // This needs `children` as ReactMarkdown seems to re-use the component instance
  const onSaveAsClick = useCallback(() => {
    setActiveTab("ide");
    return saveFileCommand(activeSection.id, codeIndex);
  }, [codeIndex, activeSection]);

  if (!match || inline) {
    return (
      <code className={className} {...props}>
        {children}
      </code>
    );
  }

  const label = getLabel({ saveAsPath, language });
  const labelIcon = getLabelIcon({ saveAsPath, language });

  return (
    <div className="code-block">
      <div className="code-block-header">
        <span className="code-block-label">
          {labelIcon.kind === "docker" ? (
            <span className="code-block-label-icon is-docker" aria-hidden />
          ) : (
            <span className="material-symbols-outlined code-block-label-icon">
              {labelIcon.name}
            </span>
          )}
          <span title={label}>{label}</span>
        </span>

        <div className="button-container">
          {canCopy && (
            <CodeBlockAction
              icon="content_copy"
              onClick={onCopyClick}
              completedText="Copied!"
              tooltip="Copy to clipboard"
            />
          )}
          {canRun && (
            <CodeBlockAction
              icon="play_arrow"
              onClick={onRunClick}
              tooltip="Run code"
            />
          )}
          {canSaveAsFile && (
            <CodeBlockAction
              icon="save"
              onClick={onSaveAsClick}
              completedText="Saved!"
              tooltip="Save file"
            />
          )}
        </div>
      </div>

      <div className="code-block-body">
        <SyntaxHighlighter
          style={darcula}
          language={language}
          PreTag="div"
          className="bg-none"
          wrapLines={highlightLines.length > 0 || printMode}
          wrapLongLines={printMode}
          showLineNumbers={highlightLines.length > 0}
          lineNumberStyle={{ display: "none" }}
          lineProps={(lineNumber) => {
            const lineProps = {
              className: "d-block",
            };
            if (printMode) lineProps.className += " print-line";

            if (highlightLines.includes(lineNumber))
              lineProps.className += " highlight-line"; // Highlight the first line (lineNumber is 1-indexed)

            return lineProps;
          }}
          {...props}
        >
          {String(children).replace(/\n$/, "")}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}
