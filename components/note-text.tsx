const URL_PATTERN = /(https?:\/\/[^\s)]+)/g

export function NoteText({ text }: { text: string }) {
  const parts = text.split(URL_PATTERN)

  return (
    <p className="text-xs leading-relaxed text-muted-foreground">
      {parts.map((part, index) =>
        part.startsWith("http") ? (
          <a
            key={`${part}-${index}`}
            href={part}
            target="_blank"
            rel="noreferrer"
            className="text-primary underline-offset-2 hover:underline"
          >
            {part}
          </a>
        ) : (
          <span key={`${part}-${index}`}>{part}</span>
        )
      )}
    </p>
  )
}
