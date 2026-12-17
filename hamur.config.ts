import tailwind from "bun-plugin-tailwind"
import db from "@hamur/db"
import fonts from "@hamur/fonts"
import seo from "@hamur/seo"
import { defineConfig } from "hamur"

const siteUrl = "https://books.hamur.dev"
const description =
  "Browse Goodreads books with Hamur: server-rendered on a Cloudflare Worker, searched with SQLite FTS5 on D1, filtered through the URL."

const themeScript = `try{var t=localStorage.getItem("theme")||"system",d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches),r=document.documentElement;r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light"}catch(e){}`

export default defineConfig(({ mode }) => ({
  framework: "react",
  site: { url: siteUrl, name: "Hamur Books", description, env: "production" },
  use: [
    db(),
    fonts({
      defaults: { subsets: ["latin"] },
      families: [
        { name: "Geist", provider: "google", weights: ["100 900"], preload: true },
        { name: "Geist Mono", provider: "google", weights: ["100 900"] },
      ],
    }),
    seo({
      // a disallowed page is never fetched, so its noindex would not be seen
      robots: { fromRules: false, groups: [{ userAgent: "*", disallow: ["/*?"] }] },
      sitemap: false,
    }),
  ],
  build: { plugins: [tailwind] },
  routeRules: {
    "/**": { noindex: true, rateLimit: { limit: 120, window: 60 } },
  },
  app: {
    data: { staleTime: 60_000 },
    manifest: {
      short_name: "Books",
      display: "standalone",
      theme_color: "#121212",
      background_color: "#fafafa",
      icons: [
        { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
        { src: "/hamur.svg", sizes: "any", type: "image/svg+xml" },
      ],
    },
    head: {
      htmlAttrs: { lang: "en" },
      bodyAttrs: {
        class: "bg-surface dark:bg-surface-dark text-black antialiased dark:text-white",
      },
      templateParams: { separator: "·" },
      meta: [
        { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
        { name: "theme-color", content: "#fafafa", media: "(prefers-color-scheme: light)" },
        { name: "theme-color", content: "#121212", media: "(prefers-color-scheme: dark)" },
        { property: "og:title", content: "Hamur Books: NextBooks, rebuilt on Hamur" },
        { property: "og:description", content: description },
        { property: "og:image", content: `${siteUrl}/social-card.png` },
        { property: "og:image:type", content: "image/png" },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        {
          property: "og:image:alt",
          content: "Hamur Books in dark mode: the filter sidebar beside a grid of book covers",
        },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      link: [{ rel: "preconnect", href: "https://images.gr-assets.com" }],
      script: [{ innerHTML: themeScript, tagPriority: "critical" }],
    },
  },
  ...(mode === "cloudflare" ? { preset: "cloudflare" } : {}),
}))
