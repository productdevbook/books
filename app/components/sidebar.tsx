import { Link } from "@hamur/adapter-react"
import { formatCount } from "#app/books.ts"
import { BookFilters } from "#app/components/book/book-filters.tsx"
import { BookMark } from "#app/components/book-mark.tsx"
import { ThemeToggle } from "#app/components/theme-toggle.tsx"
import { DiscordIcon } from "#app/components/ui/discord-icon.tsx"
import { GitHubIcon } from "#app/components/ui/github-icon.tsx"

const iconLink =
  "text-muted rounded-full p-1.5 transition-colors hover:text-black dark:hover:text-white"

export function BookSidebarContent({
  catalogSize,
  idPrefix,
  mobile = false,
}: {
  catalogSize: number
  idPrefix: string
  mobile?: boolean
}) {
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <Link
          aria-label="Hamur Books home"
          className="inline-flex items-center gap-2 text-base font-semibold tracking-tight"
          to="/"
        >
          <BookMark className="text-action size-5" />
          Hamur Books
        </Link>
      </div>
      <div className="border-divider dark:border-divider-dark mt-6 border-b pb-5">
        <p className="text-2xl font-semibold tracking-tight tabular-nums">
          {formatCount(catalogSize)}
        </p>
        <p className="text-muted mt-1 text-xs leading-5">
          books from Goodreads. Built on Hamur, served from a Cloudflare Worker.
        </p>
      </div>
      <p className="text-muted mt-5 mb-4 text-xs font-semibold tracking-wide uppercase">Filters</p>
      <BookFilters idPrefix={idPrefix} />
      <div className="border-divider dark:border-divider-dark mt-4 flex flex-col gap-3 border-t pt-4">
        <div className="flex items-center justify-between gap-2">
          {mobile ? <span /> : <ThemeToggle variant="inline" />}
          <div className="flex items-center gap-0.5">
            <a
              aria-label="View source on GitHub"
              className={iconLink}
              href="https://github.com/productdevbook/books"
              rel="noopener noreferrer"
              target="_blank"
            >
              <GitHubIcon className="size-4" />
            </a>
            <a
              aria-label="Hamur on Discord"
              className={iconLink}
              href="https://discord.hamur.dev"
              rel="noopener noreferrer"
              target="_blank"
            >
              <DiscordIcon className="size-4" />
            </a>
          </div>
        </div>
        <p className="text-muted text-xs leading-5">
          Made with{" "}
          <a
            className="inline-flex items-center gap-1 align-bottom font-semibold text-black dark:text-white"
            href="https://hamur.dev"
            rel="noopener"
            target="_blank"
            title="Hamur"
          >
            <img alt="" className="size-3.5" height={14} src="/hamur.svg" width={14} />
            hamur
          </a>
          , ported from{" "}
          <a
            className="underline hover:text-black dark:hover:text-white"
            href="https://github.com/nextjs/next-books"
            rel="noopener"
            target="_blank"
          >
            NextBooks
          </a>
        </p>
      </div>
    </>
  )
}
