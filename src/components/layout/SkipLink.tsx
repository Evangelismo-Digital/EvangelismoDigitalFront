export const MAIN_CONTENT_ID = 'conteudo'

/** First stop for keyboard and screen-reader users: jumps over the header to the page content. */
export function SkipLink() {
  return (
    <a
      href={`#${MAIN_CONTENT_ID}`}
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:shadow-raised"
    >
      Pular para o conteúdo
    </a>
  )
}
