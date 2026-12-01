import tailwind from "bun-plugin-tailwind";
import { defineConfig } from "hamur";

const siteUrl = "https://books.hamur.dev";
const description = "Browse Goodreads books with Hamur: server-rendered on a Cloudflare Worker, searched with SQLite FTS5 on D1, filtered through the URL.";

const themeScript = `try{var t=localStorage.getItem("theme")||"system",d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches),r=document.documentElement;r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light"}catch(e){}`;

export default defineConfig({
  framework: "react",
  site: { url: siteUrl, name: "Hamur Books", description, env: "production" },
  modules: ["@hamur/db", "@hamur/fonts"],
  css: ["~/styles/globals.css"],
  build: { plugins: [tailwind] },
  fonts: {
    defaults: { subsets: ["latin"] },
    families: [
      { name: "Geist", provider: "google", weights: ["100 900"], preload: true },
      { name: "Geist Mono", provider: "google", weights: ["100 900"] },
    ],
  },
  routeRules: {
    "/**": { rateLimit: { limit: 120, window: 60 } },
  },
  $env: {
    cloudflare: {
      preset: "cloudflare",
    },
  },
  app: {
    data: { staleTime: 60_000 },
    head: {
      htmlAttrs: { lang: "en" },
      bodyAttrs: { class: "bg-surface dark:bg-surface-dark text-black antialiased dark:text-white" },
      templateParams: { separator: "·" },
      meta: [
        { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
        { name: "theme-color", content: "#fafafa", media: "(prefers-color-scheme: light)" },
        { name: "theme-color", content: "#121212", media: "(prefers-color-scheme: dark)" },
        { property: "og:title", content: "Hamur Books: NextBooks, rebuilt on Hamur" },
        { property: "og:description", content: description },
        { property: "og:image", content: `${siteUrl}/social-card.png` },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      link: [
        { rel: "icon", type: "image/svg+xml", href: "/hamur.svg" },
        { rel: "preconnect", href: "https://images.gr-assets.com" },
      ],
      script: [{ innerHTML: themeScript, tagPriority: "critical" }],
    },
  },
});
