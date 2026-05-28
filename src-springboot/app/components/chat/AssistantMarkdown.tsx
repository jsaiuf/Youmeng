import { memo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";

const markdownComponents: Components = {
  p: ({ children }) => (
    <p className="mb-3 last:mb-0 text-[15px] leading-[1.75] text-slate-800">{children}</p>
  ),
  h1: ({ children }) => (
    <h1 className="mb-3 mt-4 first:mt-0 text-xl font-semibold leading-8 text-slate-900">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="mb-2 mt-4 first:mt-0 text-lg font-semibold leading-7 text-slate-900">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mb-2 mt-3 first:mt-0 text-base font-semibold leading-7 text-slate-900">
      {children}
    </h3>
  ),
  ul: ({ children }) => (
    <ul className="mb-3 list-disc space-y-1 pl-5 text-[15px] leading-[1.75] text-slate-800 last:mb-0">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-3 list-decimal space-y-1 pl-5 text-[15px] leading-[1.75] text-slate-800 last:mb-0">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="text-[15px] leading-[1.75]">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="mb-3 border-l-4 border-blue-200 pl-4 text-[15px] leading-[1.75] text-slate-600 last:mb-0">
      {children}
    </blockquote>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-[15px] leading-[1.75] text-blue-600 underline underline-offset-2 hover:text-blue-700"
    >
      {children}
    </a>
  ),
  code: ({ className, children }) => {
    const isBlock = className?.includes("language-");
    if (isBlock) {
      return (
        <code className={`block font-mono text-[13px] leading-6 text-slate-800 ${className ?? ""}`}>
          {children}
        </code>
      );
    }
    return (
      <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px] leading-6 text-slate-800">
        {children}
      </code>
    );
  },
  pre: ({ children }) => (
    <pre className="mb-3 overflow-x-auto rounded-xl bg-slate-100 p-4 text-[13px] leading-6 last:mb-0">
      {children}
    </pre>
  ),
  table: ({ children }) => (
    <div className="mb-3 overflow-x-auto last:mb-0">
      <table className="min-w-full border-collapse text-[14px] leading-6 text-slate-800">
        {children}
      </table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border border-slate-200 bg-slate-50 px-3 py-2 text-left font-medium">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border border-slate-200 px-3 py-2">{children}</td>
  ),
  hr: () => <hr className="my-4 border-slate-200" />,
  strong: ({ children }) => (
    <strong className="font-semibold text-slate-900">{children}</strong>
  ),
  em: ({ children }) => <em className="text-slate-800">{children}</em>,
};

interface AssistantMarkdownProps {
  content: string;
}

function AssistantMarkdownInner({ content }: AssistantMarkdownProps) {
  return (
    <div className="chat-markdown min-w-0 text-[15px] leading-[1.75] text-slate-800">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
        {content}
      </ReactMarkdown>
    </div>
  );
}

export const AssistantMarkdown = memo(AssistantMarkdownInner);
