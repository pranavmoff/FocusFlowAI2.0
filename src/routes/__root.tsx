import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { supabase } from "@/integrations/supabase/client";
import { CANONICAL_SITE_URL } from "@/lib/site-url";
import { Toaster } from "sonner";

function NotFoundComponent() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="glass rounded-2xl px-10 py-12 text-center">
        <p className="font-mono text-xs font-medium tracking-widest text-muted-foreground">404</p>
        <h1 className="mt-3 font-display text-3xl font-semibold">Page not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The route you requested doesn&apos;t exist or has moved.
        </p>
        <a
          href="/"
          className="mt-6 inline-flex rounded-lg bg-gradient-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-glow transition hover:opacity-95"
        >
          Back to FocusFlow
        </a>
      </div>
    </main>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    console.error("Root error boundary caught:", error);
  }, [error]);
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="glass max-w-md rounded-2xl p-8 text-center">
        <h1 className="font-display text-xl font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          An unexpected error interrupted this view. Retry or return home.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="rounded-lg bg-gradient-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-glow transition hover:opacity-95"
          >
            Try again
          </button>
          <a
            href="/"
            className="rounded-lg border border-border bg-surface-strong px-4 py-2 text-sm text-foreground transition hover:border-primary/50"
          >
            Home
          </a>
        </div>
      </div>
    </main>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "color-scheme", content: "dark light" },
      { title: "FocusFlow AI | Productivity Intelligence Platform" },
      {
        name: "description",
        content:
          "Track daily work, habits, and goals in one place with grounded AI coaching and transparent focus analytics.",
      },
      { name: "author", content: "FocusFlow AI" },
      { name: "theme-color", content: "#100D18" },
      { property: "og:title", content: "FocusFlow AI | Productivity Intelligence Platform" },
      {
        property: "og:description",
        content:
          "Track daily work, habits, and goals in one place with grounded AI coaching and transparent focus analytics.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: CANONICAL_SITE_URL },
      { property: "og:image", content: `${CANONICAL_SITE_URL}/og-image.png` },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "FocusFlow AI — Structured focus analytics." },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "FocusFlow AI | Productivity Intelligence Platform" },
      {
        name: "twitter:description",
        content:
          "Track daily work, habits, and goals in one place with grounded AI coaching and transparent focus analytics.",
      },
      { name: "twitter:image", content: `${CANONICAL_SITE_URL}/og-image.png` },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "canonical", href: CANONICAL_SITE_URL },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32x32.png" },
      { rel: "icon", type: "image/png", sizes: "16x16", href: "/favicon-16x16.png" },
      { rel: "shortcut icon", href: "/favicon.ico" },
      { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
      { rel: "manifest", href: "/site.webmanifest" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500;600&family=Inter:wght@400;500;600;700&family=Manrope:wght@500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

const themeBootScript = `(function(){try{var t=localStorage.getItem('ff-theme');if(t!=='light'&&t!=='dark')t='dark';var r=document.documentElement;r.classList.remove('light','dark');r.classList.add(t);r.style.colorScheme=t;var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='light'?'#F4F0F7':'#100D18');}catch(e){document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark';}})();`;

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event: string) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });
    return () => subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
      <Toaster
        position="bottom-right"
        closeButton
        offset={{ bottom: 20, right: 20 }}
        mobileOffset={{ bottom: 16, left: 16, right: 16 }}
        toastOptions={{
          classNames: {
            toast:
              "!bg-surface !text-foreground !border !border-border !shadow-lg !font-sans !rounded-xl",
            description: "!text-muted-foreground",
            actionButton: "!bg-primary !text-primary-foreground !rounded-md",
            cancelButton: "!bg-surface-strong !text-foreground !rounded-md",
          },
        }}
      />
    </QueryClientProvider>
  );
}
