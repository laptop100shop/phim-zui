export interface Cue {
  start: number
  end: number
  text: string
}

const TIMING = /(?:(\d+):)?(\d{1,2}):(\d{2})[.,](\d{1,3})\s*-->\s*(?:(\d+):)?(\d{1,2}):(\d{2})[.,](\d{1,3})/
const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', nbsp: ' ', quot: '"' }

const seconds = (h = '0', m = '0', s = '0', ms = '0') => +h * 3600 + +m * 60 + +s + +ms.padEnd(3, '0') / 1000

/** Đọc cả SRT lẫn WebVTT. Kết quả là chữ thuần, không bao giờ chèn thành HTML. */
export function parseSubtitle(source: string): Cue[] {
  const cues: Cue[] = []
  for (const block of source.replace(/\r\n?/g, '\n').split(/\n[ \t]*\n/)) {
    const lines = block.split('\n')
    const at = lines.findIndex((line) => TIMING.test(line))
    if (at < 0) continue
    const [, h1, m1, s1, f1, h2, m2, s2, f2] = TIMING.exec(lines[at]!)!
    const text = lines
      .slice(at + 1)
      .join('\n')
      .replace(/<[^>\n]*>|\{\\[^}]*\}/g, '')
      .replace(/&(amp|lt|gt|nbsp|quot);/g, (_, name: string) => ENTITIES[name]!)
      .trim()
    const cue = { start: seconds(h1, m1, s1, f1), end: seconds(h2, m2, s2, f2), text }
    if (text && cue.end > cue.start) cues.push(cue)
  }
  return cues.sort((a, b) => a.start - b.start)
}

export const cueAt = (cues: Cue[], time: number) =>
  cues
    .filter((cue) => cue.start <= time && time < cue.end)
    .map((cue) => cue.text)
    .join('\n')

/** File phụ đề Việt cũ hay lưu bằng UTF-16 hoặc Windows-1258 thay vì UTF-8. */
export function decodeSubtitle(bytes: Uint8Array): string {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes)
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder('utf-16be').decode(bytes)
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    return new TextDecoder('windows-1258').decode(bytes).normalize('NFC')
  }
}
