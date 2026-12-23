/**
 * AI Roleplay Platform - 故事线：剧本导出
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 导出 Markdown / EPUB / PDF。PDF/EPUB 生成走 Queues 异步（重计算不阻塞请求）。
 */

import type { ExportRequest, StoryTree } from './types';

/** 导出结果 */
export interface StoryExportResult {
  filename: string;
  contentType: string;
  /** 文本内容（markdown/txt）或 base64（二进制格式） */
  content: string;
  encoding: 'utf-8' | 'base64';
}

/** 深度优先遍历剧情树，生成线性剧本 */
function linearize(tree: StoryTree): { title: string; content: string }[] {
  const visited = new Set<string>();
  const sections: { title: string; content: string }[] = [];
  const nodeMap = new Map(tree.nodes.map((n) => [n.id, n]));

  const walk = (nodeId: string, depth: number): void => {
    if (visited.has(nodeId)) return;
    visited.add(nodeId);
    const node = nodeMap.get(nodeId);
    if (!node) return;
    sections.push({ title: `${'　'.repeat(depth)}${node.title}`, content: node.content });
    if (node.ending) {
      sections.push({ title: `${'　'.repeat(depth)}【结局】${node.ending.name}`, content: '' });
      return;
    }
    if (node.choices?.length) {
      for (const choice of node.choices) {
        sections.push({ title: `${'　'.repeat(depth + 1)}▸ ${choice.label}`, content: '' });
        walk(choice.targetId, depth + 1);
      }
    } else if (node.nextId) {
      walk(node.nextId, depth);
    }
  };

  walk(tree.currentNodeId, 0);
  // 补充未访问的孤立节点（如玩家回溯前的分支）
  for (const n of tree.nodes) {
    if (!visited.has(n.id)) walk(n.id, 0);
  }
  return sections;
}

/** 导出为 Markdown */
export function exportMarkdown(tree: StoryTree, req: ExportRequest): StoryExportResult {
  const sections = linearize(tree);
  const lines: string[] = [`# ${req.title ?? tree.title}`, ''];
  for (const s of sections) {
    if (s.content) {
      lines.push(`## ${s.title}`, '', s.content, '');
    } else {
      lines.push(s.title, '');
    }
  }
  if (req.includeStats) {
    lines.push('---', '', '> 属性与世界状态见存档快照。');
  }
  const content = lines.join('\n');
  return {
    filename: `${tree.title || 'script'}.md`,
    contentType: 'text/markdown; charset=utf-8',
    content,
    encoding: 'utf-8',
  };
}

/**
 * 导出为 EPUB（最小合规结构）。
 * EPUB = zip 容器；此处生成 XHTML 内容 + mimetype，由存储层打包。
 * 完整 zip 打包在 Queues 任务中执行（避免阻塞请求）。
 */
export function exportEpubParts(tree: StoryTree, req: ExportRequest): {
  mimetype: string;
  containerXml: string;
  opf: string;
  nav: string;
  chapters: { id: string; title: string; xhtml: string }[];
} {
  const sections = linearize(tree);
  const chapters = sections
    .filter((s) => s.content)
    .map((s, i) => ({
      id: `ch${i + 1}`,
      title: s.title.trim(),
      xhtml: `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml">
<head><title>${escapeXml(s.title)}</title></head>
<body><h1>${escapeXml(s.title)}</h1><p>${escapeXml(s.content)}</p></body>
</html>`,
    }));

  return {
    mimetype: 'application/epub+zip',
    containerXml: `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles>
</container>`,
    opf: `<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:title>${escapeXml(req.title ?? tree.title)}</dc:title>
    <dc:language>zh</dc:language>
    <dc:identifier id="bookid">aetherium-${tree.id}</dc:identifier>
  </metadata>
  <manifest>
    <item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
    ${chapters.map((c) => `<item id="${c.id}" href="${c.id}.xhtml" media-type="application/xhtml+xml"/>`).join('\n    ')}
  </manifest>
  <spine>
    ${chapters.map((c) => `<itemref idref="${c.id}"/>`).join('\n    ')}
  </spine>
</package>`,
    nav: `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops">
<head><title>目录</title></head>
<body><nav epub:type="toc"><ol>
${chapters.map((c) => `<li><a href="${c.id}.xhtml">${escapeXml(c.title)}</a></li>`).join('\n')}
</ol></nav></body>
</html>`,
    chapters,
  };
}

/** 导出为纯文本（PDF 生成的中间格式，PDF 渲染走 Queues + 打印引擎） */
export function exportPlainText(tree: StoryTree, req: ExportRequest): StoryExportResult {
  const sections = linearize(tree);
  const lines = [req.title ?? tree.title, '='.repeat(20), ''];
  for (const s of sections) {
    lines.push(s.title, s.content, '');
  }
  return {
    filename: `${tree.title || 'script'}.txt`,
    contentType: 'text/plain; charset=utf-8',
    content: lines.join('\n'),
    encoding: 'utf-8',
  };
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
