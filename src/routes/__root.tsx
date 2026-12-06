import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { LanguageProvider, useI18n } from "../i18n/i18n";
import { Toaster } from "../components/ui/sonner";
import { Button } from "../components/ui/button";

function NotFoundComponent() {
  const { lang } = useI18n();
  const ru = lang === "ru";
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-16">
      <div className="w-full max-w-lg border-t border-border pt-8 text-center">
        <p className="eyebrow-label">Elite Calisthenics</p>
        <p aria-hidden="true" className="heading-display numbers-tabular mt-5 text-8xl text-accent">404</p>
        <h1 className="heading-display mt-5 text-3xl text-foreground">{ru ? "Страница не найдена" : "Page not found"}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {ru ? "Такой страницы нет или она была перемещена." : "This page doesn't exist or has been moved."}
        </p>
        <div className="mt-6">
          <Button asChild size="lg"><Link to="/">{ru ? "На главную" : "Back to home"}</Link></Button>
        </div>
      </div>
    </main>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  const { lang } = useI18n();
  const ru = lang === "ru";
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-16">
      <div className="w-full max-w-lg border-t border-border pt-8 text-center">
        <p className="eyebrow-label">Elite Calisthenics</p>
        <h1 className="heading-display mt-5 text-3xl text-foreground">
          {ru ? "Страница не загрузилась" : "Page couldn't load"}
        </h1>
        <p role="alert" className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {ru ? "Произошла ошибка. Попробуйте ещё раз или вернитесь на главную." : "Something went wrong. Try again or return to the home page."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button
            onClick={() => {
              router.invalidate();
              reset();
            }}
          >
            {ru ? "Попробовать снова" : "Try again"}
          </Button>
          <Button asChild variant="outline"><a href="/">{ru ? "На главную" : "Back to home"}</a></Button>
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
      { title: "Elite Calisthenics — Elite Bodyweight Training" },
      {
        name: "description",
        content:
          "The premium calisthenics platform for pull-up bars and parallel bars.",
      },
      { name: "theme-color", content: "#101010" },
      { property: "og:site_name", content: "Elite Calisthenics" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "shortcut icon", href: "/favicon.ico" },
      { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32.png" },
      { rel: "icon", type: "image/png", sizes: "128x128", href: "/favicon-128.png" },
      { rel: "icon", type: "image/png", sizes: "512x512", href: "/favicon-512.png" },
      { rel: "apple-touch-icon", sizes: "180x180", href: "/favicon-128.png" },
      {
        rel: "preconnect",
        href: "https://fonts.googleapis.com",
      },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Oswald:wght@600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap",
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Elite Calisthenics",
          url: "https://elite-calisthenics.lovable.app",
          description:
            "Elite calisthenics training platform for pull-up bars and parallel bars — adaptive programs, AI coach, and progress tracking.",
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Elite Calisthenics",
          url: "https://elite-calisthenics.lovable.app",
          inLanguage: ["en", "ru"],
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return <LanguageProvider><LocalizedShell>{children}</LocalizedShell></LanguageProvider>;
}

function LocalizedShell({ children }: { children: ReactNode }) {
  const { fullLang } = useI18n();
  return (
    <html lang={fullLang}>
      <head>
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

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
      <Toaster />
    </QueryClientProvider>
  );
}
