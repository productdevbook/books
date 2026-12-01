import { useRoute, useRouter } from "@hamur/adapter-react";
import { Search as SearchIcon, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { IconButton } from "~/components/ui/icon-button.tsx";
import { Input } from "~/components/ui/input.tsx";
import { Spinner } from "~/components/ui/spinner.tsx";
import { buildHref, parseSearchParams, withFilters } from "#shared/url-state.ts";

const DEBOUNCE_MS = 220;

export function BookSearch() {
  const route = useRoute();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const running = useRef(0);
  const inputId = useId();
  const [pending, setPending] = useState(false);
  const search = parseSearchParams(route.query).search ?? "";
  const sent = useRef(search);

  useEffect(() => {
    if (search === sent.current) return;
    sent.current = search;
    if (inputRef.current) inputRef.current.value = search;
  }, [search]);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  async function navigate(value: string) {
    const query = value.trim();
    sent.current = query;
    const current = parseSearchParams(Object.fromEntries(new URLSearchParams(window.location.search)));
    setPending(true);
    running.current++;
    try {
      await router.replace(buildHref(withFilters(current, { search: query || undefined })), { scroll: false });
    } finally {
      if (--running.current === 0) setPending(false);
    }
  }

  return (
    <form
      action="/"
      aria-busy={pending}
      className="relative flex-1"
      data-filtering={pending ? "" : undefined}
      onSubmit={(event) => {
        event.preventDefault();
        if (timerRef.current) clearTimeout(timerRef.current);
        void navigate(inputRef.current?.value ?? "");
      }}
      role="search"
    >
      <label className="sr-only" htmlFor={inputId}>
        Search books
      </label>
      <span aria-hidden className="text-muted pointer-events-none absolute top-1/2 left-3.5 flex size-4 -translate-y-1/2 items-center justify-center">
        {pending ? <Spinner className="size-4" /> : <SearchIcon className="size-4" />}
      </span>
      <Input
        className="peer"
        defaultValue={search}
        id={inputId}
        name="search"
        onChange={(event) => {
          const { value } = event.target;
          if (timerRef.current) clearTimeout(timerRef.current);
          timerRef.current = setTimeout(() => void navigate(value), DEBOUNCE_MS);
        }}
        placeholder="Search books…"
        ref={inputRef}
        type="search"
        variant="search"
      />
      <IconButton
        className="absolute top-1/2 right-1.5 -translate-y-1/2 peer-placeholder-shown:hidden"
        label="Clear search"
        onClick={() => {
          if (timerRef.current) clearTimeout(timerRef.current);
          if (inputRef.current) inputRef.current.value = "";
          void navigate("");
          inputRef.current?.focus();
        }}
      >
        <X className="size-4" />
      </IconButton>
    </form>
  );
}
