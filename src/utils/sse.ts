export type AiStreamSnapshot = {
  thinking: string
  markdown: string
  phase: 'thinking' | 'answer' | 'done' | 'error'
  thinkingDone: boolean
  sessionId: string
}

type SseChunk = {
  type?: string
  delta?: string
  markdown?: string
  thinking?: string
  reply?: string
  sessionId?: string
  done?: boolean
}

class AiSseParser {
  leftover = ''
  markdown = ''
  thinking = ''
  phase: AiStreamSnapshot['phase'] = 'thinking'
  thinkingDone = false
  sessionId = ''

  snapshot(): AiStreamSnapshot {
    return {
      thinking: this.thinking,
      markdown: this.markdown,
      phase: this.phase,
      thinkingDone: this.thinkingDone,
      sessionId: this.sessionId,
    }
  }

  feed(piece: string, onUpdate: (snap: AiStreamSnapshot) => void) {
    this.leftover += piece.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
    const parts = this.leftover.split('\n')
    this.leftover = parts.pop() || ''
    for (const line of parts) this.consume(line.trim(), onUpdate)
  }

  finish(onUpdate: (snap: AiStreamSnapshot) => void) {
    if (this.leftover.trim()) this.consume(this.leftover.trim(), onUpdate)
    this.leftover = ''
    if (!this.markdown && this.thinking && !this.thinkingDone) {
      this.thinkingDone = true
      this.phase = 'answer'
      onUpdate(this.snapshot())
    }
    return this.snapshot()
  }

  private consume(line: string, onUpdate: (snap: AiStreamSnapshot) => void) {
    if (!line || line.startsWith(':')) return
    const json = line.startsWith('data:') ? line.slice(5).trim() : line
    if (!json || json === '[DONE]' || json[0] !== '{') return
    try {
      const chunk = JSON.parse(json) as SseChunk
      this.apply(chunk, onUpdate)
    } catch {
      /* ignore malformed sse */
    }
  }

  private apply(chunk: SseChunk, onUpdate: (snap: AiStreamSnapshot) => void) {
    if (chunk.sessionId) this.sessionId = chunk.sessionId
    const type = chunk.type || (chunk.done ? 'done' : '')
    if (type === 'think_start') {
      this.phase = 'thinking'
      this.thinkingDone = false
      onUpdate(this.snapshot())
      return
    }
    if (type === 'think_delta' || type === 'start') {
      this.phase = 'thinking'
      this.thinkingDone = false
      if (chunk.thinking && chunk.thinking !== '正在思考…') this.thinking = chunk.thinking
      else if (chunk.delta && chunk.delta !== '正在思考…') this.thinking += chunk.delta
      onUpdate(this.snapshot())
      return
    }
    if (type === 'think_end') {
      if (chunk.thinking) this.thinking = chunk.thinking
      this.thinkingDone = true
      this.phase = 'answer'
      onUpdate(this.snapshot())
      return
    }
    if (type === 'delta') {
      if (this.thinking && !this.thinkingDone) this.thinkingDone = true
      this.phase = 'answer'
      if (chunk.markdown) this.markdown = chunk.markdown
      else if (chunk.reply) this.markdown = chunk.reply
      else if (chunk.delta) this.markdown += chunk.delta
      onUpdate(this.snapshot())
      return
    }
    if (type === 'done') {
      this.thinkingDone = true
      this.phase = 'done'
      if (chunk.markdown) this.markdown = chunk.markdown
      else if (chunk.reply) this.markdown = chunk.reply
      onUpdate(this.snapshot())
      return
    }
    if (type === 'error') {
      this.phase = 'error'
      this.markdown = this.markdown || chunk.delta || chunk.markdown || 'AI 生成失败'
      onUpdate(this.snapshot())
      return
    }
    if (chunk.markdown) {
      this.phase = 'answer'
      this.markdown = chunk.markdown
      onUpdate(this.snapshot())
    } else if (chunk.reply) {
      this.phase = 'answer'
      this.markdown = chunk.reply
      onUpdate(this.snapshot())
    } else if (chunk.delta) {
      this.phase = 'answer'
      this.markdown += chunk.delta
      onUpdate(this.snapshot())
    }
  }
}

export async function consumeAiSse(
  resp: Response,
  onUpdate: (snap: AiStreamSnapshot) => void,
) {
  if (!resp.ok || !resp.body) throw new Error('AI 服务暂不可用')
  const parser = new AiSseParser()
  const reader = resp.body.getReader()
  const decoder = new TextDecoder('utf-8')
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    parser.feed(decoder.decode(value, { stream: true }), onUpdate)
  }
  return parser.finish(onUpdate)
}
