import React, { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';

export interface TocHeading {
  id: string;
  level: number;
  text: string;
}

export function slugifyHeading(text: string): string {
  return text
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

export function stripFrontmatter(md: string): string {
  if (!md.startsWith('---')) return md;
  const endIdx = md.indexOf('\n---', 3);
  if (endIdx === -1) return md;
  return md.slice(endIdx + 4).trimStart();
}

export function extractHeadings(md: string): TocHeading[] {
  const body = stripFrontmatter(md);
  const lines = body.split('\n');
  const headings: TocHeading[] = [];
  let inCode = false;
  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    const match = line.match(/^(#{2})\s+(.+)$/);
    if (match) {
      const text = match[2].trim();
      headings.push({
        id: slugifyHeading(text),
        level: match[1].length,
        text,
      });
    }
  }
  return headings;
}

type Block =
  | { type: 'h1' | 'h2' | 'h3' | 'h4'; text: string; id: string }
  | { type: 'hr' }
  | { type: 'code'; lang: string; content: string }
  | { type: 'blockquote'; text: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'ul'; items: Array<{ text: string; checked?: boolean }> }
  | { type: 'ol'; items: string[] }
  | { type: 'p'; text: string };

function parseMarkdown(raw: string): Block[] {
  const lines = stripFrontmatter(raw).split('\n');
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push({ type: 'code', lang, content: codeLines.join('\n') });
      continue;
    }

    if (trimmed === '---' || trimmed === '***') {
      blocks.push({ type: 'hr' });
      i++;
      continue;
    }

    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3 | 4;
      const text = headingMatch[2].trim();
      blocks.push({ type: `h${level}`, text, id: slugifyHeading(text) });
      i++;
      continue;
    }

    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push({ type: 'blockquote', text: quoteLines.join(' ') });
      continue;
    }

    if (trimmed.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[i + 1])) {
      const splitRow = (row: string) =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((cell) => cell.trim());
      const headers = splitRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim() !== '') {
        rows.push(splitRow(lines[i]));
        i++;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items: Array<{ text: string; checked?: boolean }> = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        const content = lines[i].trim().replace(/^[-*]\s+/, '');
        const taskMatch = content.match(/^\[([ xX])\]\s+(.+)$/);
        if (taskMatch) {
          items.push({ text: taskMatch[2], checked: taskMatch[1].toLowerCase() === 'x' });
        } else {
          items.push({ text: content });
        }
        i++;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && (/^\d+\.\s+/.test(lines[i].trim()) || /^\s{2,}[-*]\s+/.test(lines[i]))) {
        const cur = lines[i];
        if (/^\d+\.\s+/.test(cur.trim())) {
          items.push(cur.trim().replace(/^\d+\.\s+/, ''));
        } else if (items.length > 0) {
          items[items.length - 1] += '\n' + cur.trim().replace(/^[-*]\s+/, '');
        }
        i++;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    const paraLines: string[] = [trimmed];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('>') &&
      lines[i].trim() !== '---' &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push({ type: 'p', text: paraLines.join(' ') });
  }

  return blocks;
}

function renderEvidenceSpan(token: string, key: string): React.ReactNode {
  if (token === 'GÖZLEM') {
    return (
      <span key={key} className="font-mono text-xs font-medium text-zinc-900">
        GÖZLEM
      </span>
    );
  }
  if (token === 'ÇIKARIM') {
    return (
      <span key={key} className="font-mono text-xs font-medium text-red-900">
        ÇIKARIM
      </span>
    );
  }
  if (token === 'BELİRSİZ') {
    return (
      <span key={key} className="font-mono text-xs font-medium text-zinc-500">
        BELİRSİZ
      </span>
    );
  }
  return token;
}

function renderInline(text: string): React.ReactNode[] {
  const regex =
    /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|(?<![A-Za-zÇĞİÖŞÜçğıöşü])(?:GÖZLEM|ÇIKARIM|BELİRSİZ)(?![A-Za-zÇĞİÖŞÜçğıöşü]))/g;
  const parts = text.split(regex);
  return parts.map((part, idx) => {
    const key = `inl-${idx}`;
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={key} className="font-semibold text-zinc-950">
          {renderInline(part.slice(2, -2))}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={key} className="italic text-zinc-800">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={key} className="font-mono text-[0.87em] text-zinc-900 bg-zinc-100 px-1 py-0.5 rounded-sm">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part === 'GÖZLEM' || part === 'ÇIKARIM' || part === 'BELİRSİZ') {
      return renderEvidenceSpan(part, key);
    }
    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

function CodeBlock({ content, lang }: { content: string; lang: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="my-6 border border-zinc-200 bg-zinc-50 rounded-md overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-200 bg-white">
        <span className="font-mono text-xs text-zinc-500">{lang || 'metin'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 whitespace-nowrap shrink-0 transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-red-900" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Kopyalandı' : 'Kopyala'}</span>
        </button>
      </div>
      <pre className="p-4 overflow-x-auto font-mono text-[13px] leading-relaxed text-zinc-800 whitespace-pre-wrap">
        <code>{content}</code>
      </pre>
    </div>
  );
}

interface MarkdownRendererProps {
  markdown: string;
  searchQuery: string;
}

export function MarkdownRenderer({ markdown, searchQuery }: MarkdownRendererProps) {
  const blocks = useMemo(() => parseMarkdown(markdown), [markdown]);
  const normalizedQuery = searchQuery.trim().toLocaleLowerCase('tr-TR');

  const visibleBlocks = useMemo(() => {
    if (!normalizedQuery) return blocks;
    return blocks.filter((block) => {
      if (block.type === 'hr') return false;
      if (block.type === 'h1' || block.type === 'h2' || block.type === 'h3' || block.type === 'h4') {
        return block.text.toLocaleLowerCase('tr-TR').includes(normalizedQuery);
      }
      if (block.type === 'p' || block.type === 'blockquote') {
        return block.text.toLocaleLowerCase('tr-TR').includes(normalizedQuery);
      }
      if (block.type === 'code') {
        return block.content.toLocaleLowerCase('tr-TR').includes(normalizedQuery);
      }
      if (block.type === 'ul') {
        return block.items.some((item) => item.text.toLocaleLowerCase('tr-TR').includes(normalizedQuery));
      }
      if (block.type === 'ol') {
        return block.items.some((item) => item.toLocaleLowerCase('tr-TR').includes(normalizedQuery));
      }
      if (block.type === 'table') {
        return (
          block.headers.some((h) => h.toLocaleLowerCase('tr-TR').includes(normalizedQuery)) ||
          block.rows.some((r) => r.some((c) => c.toLocaleLowerCase('tr-TR').includes(normalizedQuery)))
        );
      }
      return true;
    });
  }, [blocks, normalizedQuery]);

  if (normalizedQuery && visibleBlocks.length === 0) {
    return (
      <div className="py-16 border-t border-b border-zinc-200 text-zinc-600 text-sm">
        Aradığınız ifade (<span className="font-medium text-zinc-900">{searchQuery}</span>) ile eşleşen bölüm bulunamadı.
      </div>
    );
  }

  return (
    <div className="text-[15px] leading-[1.75] text-zinc-700">
      {visibleBlocks.map((block, idx) => {
        const key = `blk-${idx}`;
        switch (block.type) {
          case 'h1':
            return null;
          case 'h2':
            return (
              <h2
                key={key}
                id={block.id}
                className="scroll-mt-24 font-serif text-2xl sm:text-[28px] font-medium tracking-tight text-zinc-950 mt-14 mb-5 pt-8 border-t border-zinc-200 first:mt-0 first:pt-0 first:border-t-0"
              >
                {block.text}
              </h2>
            );
          case 'h3':
            return (
              <h3
                key={key}
                id={block.id}
                className="scroll-mt-24 font-serif text-lg sm:text-xl font-medium text-zinc-950 mt-9 mb-3"
              >
                {block.text}
              </h3>
            );
          case 'h4':
            return (
              <h4 key={key} id={block.id} className="scroll-mt-24 text-base font-semibold text-zinc-900 mt-7 mb-2">
                {block.text}
              </h4>
            );
          case 'hr':
            return <hr key={key} className="my-10 border-zinc-200" />;
          case 'p':
            return (
              <p key={key} className="my-4 max-w-[70ch]">
                {renderInline(block.text)}
              </p>
            );
          case 'blockquote':
            return (
              <blockquote
                key={key}
                className="my-6 px-5 py-4 border border-zinc-200 bg-zinc-50 rounded-md text-sm leading-relaxed text-zinc-700"
              >
                {renderInline(block.text)}
              </blockquote>
            );
          case 'code':
            return <CodeBlock key={key} content={block.content} lang={block.lang} />;
          case 'ul':
            return (
              <ul key={key} className="my-4 space-y-2 max-w-[72ch]">
                {block.items.map((item, i) => (
                  <li key={`${key}-li-${i}`} className="flex items-start gap-3">
                    {item.checked !== undefined ? (
                      <span
                        aria-hidden="true"
                        className="mt-1.5 w-3.5 h-3.5 border border-zinc-400 rounded-xs shrink-0 inline-block"
                      />
                    ) : (
                      <span aria-hidden="true" className="text-zinc-400 select-none shrink-0">
                        –
                      </span>
                    )}
                    <span>{renderInline(item.text)}</span>
                  </li>
                ))}
              </ul>
            );
          case 'ol':
            return (
              <ol key={key} className="my-4 space-y-3 max-w-[72ch]">
                {block.items.map((item, i) => {
                  const subLines = item.split('\n');
                  return (
                    <li key={`${key}-oi-${i}`} className="flex items-start gap-3">
                      <span className="font-mono text-xs text-zinc-500 tabular-nums mt-1.5 w-5 shrink-0">
                        {String(i + 1).padStart(2, '0')}.
                      </span>
                      <div className="space-y-1.5">
                        <div>{renderInline(subLines[0])}</div>
                        {subLines.slice(1).map((sub, si) => (
                          <div key={si} className="pl-3 text-sm text-zinc-600 flex items-start gap-2">
                            <span aria-hidden="true" className="text-zinc-400">
                              –
                            </span>
                            <span>{renderInline(sub)}</span>
                          </div>
                        ))}
                      </div>
                    </li>
                  );
                })}
              </ol>
            );
          case 'table':
            return (
              <div key={key} className="my-7 overflow-x-auto border-t border-b border-zinc-200">
                <table className="w-full text-left border-collapse text-[13px] leading-relaxed">
                  <thead>
                    <tr className="border-b border-zinc-300 bg-zinc-50">
                      {block.headers.map((h, hi) => (
                        <th key={hi} className="py-2.5 px-3 font-semibold text-zinc-900 align-bottom whitespace-nowrap">
                          {renderInline(h)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200">
                    {block.rows.map((row, ri) => (
                      <tr key={ri} className="hover:bg-zinc-50/70 transition-colors">
                        {row.map((cell, ci) => (
                          <td key={ci} className="py-2.5 px-3 text-zinc-700 align-top tabular-nums">
                            {renderInline(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
