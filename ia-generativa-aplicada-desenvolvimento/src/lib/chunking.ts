/**
 * Divide um documento em trechos (chunks) menores para a busca semântica.
 * Mantém as seções Markdown juntas e respeita um tamanho máximo aproximado.
 */
export function chunkText(text: string, maxChars = 900): string[] {
  const lines = text.split("\n");
  const title = lines.find((l) => l.startsWith("# "))?.replace(/^#\s+/, "") ?? "";

  // Agrupa por seções de nível 2 (## ...)
  const sections: string[] = [];
  let current: string[] = [];
  for (const line of lines) {
    if (line.startsWith("## ") && current.join("\n").trim()) {
      sections.push(current.join("\n").trim());
      current = [];
    }
    current.push(line);
  }
  if (current.join("\n").trim()) sections.push(current.join("\n").trim());

  // Junta seções pequenas e quebra as grandes
  const chunks: string[] = [];
  let buffer = "";
  for (const section of sections) {
    if ((buffer + "\n\n" + section).length <= maxChars) {
      buffer = buffer ? `${buffer}\n\n${section}` : section;
      continue;
    }
    if (buffer) chunks.push(buffer);
    if (section.length <= maxChars) {
      buffer = section;
    } else {
      const paragraphs = section.split(/\n{2,}/);
      buffer = "";
      for (const p of paragraphs) {
        if ((buffer + "\n\n" + p).length > maxChars && buffer) {
          chunks.push(buffer);
          buffer = p;
        } else {
          buffer = buffer ? `${buffer}\n\n${p}` : p;
        }
      }
    }
  }
  if (buffer) chunks.push(buffer);

  // Garante que cada trecho carregue o título do documento (melhora a busca)
  return chunks.map((c) => (title && !c.startsWith("# ") ? `# ${title}\n${c}` : c));
}
