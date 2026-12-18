import { Switch, Route, Redirect, Router as WouterRouter, useLocation } from "wouter";
import { langFromPath, isLang, type Lang } from "@/lib/i18n-url";
import { LangHint } from "@/components/LangHint";
import FastamorMain from "@/pages/FastamorMain";
import NotFound from "@/pages/not-found";
import { lazy, Suspense, useLayoutEffect } from "react";

const BlogView = lazy(() => import("@/views/BlogView"));
const ArticleView = lazy(() => import("@/views/ArticleView"));
const DestinationView = lazy(() => import("@/views/DestinationView"));
const VoiceView = lazy(() => import("@/views/VoiceView"));
const PrivacyView = lazy(() => import("@/views/PrivacyView"));

function LoadingSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FFFDF7]">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"/>
    </div>
  );
}

function LangRoutes({ lang, base }: { lang: Lang; base: string }) {
  return (
    <Switch>
      <Route path={`${base}/blog`}>
        <Suspense fallback={<LoadingSpinner />}>
          <BlogView lang={lang} />
        </Suspense>
      </Route>
      <Route path={`${base}/article/:slug`}>
        {(params) => (
          <Suspense fallback={<LoadingSpinner />}>
            <ArticleView key={`${lang}-${params.slug}`} slug={params.slug} lang={lang} />
          </Suspense>
        )}
      </Route>
      <Route path={`${base}/destination/:slug`}>
        {(params) => isLang(lang) ? (
          <Suspense fallback={<LoadingSpinner />}>
            <DestinationView key={`${lang}-${params.slug}`} slug={params.slug} lang={lang} />
          </Suspense>
        ) : <Redirect to={`/destination/${params.slug}`} replace />}
      </Route>
      <Route path={`${base}/voice`}>
        {isLang(lang) ? (
          <Suspense fallback={<LoadingSpinner />}><VoiceView lang={lang} /></Suspense>
        ) : <Redirect to="/voice" replace />}
      </Route>
      <Route path={`${base}/privacy`}>
        {isLang(lang) ? (
          <Suspense fallback={<LoadingSpinner />}><PrivacyView lang={lang} /></Suspense>
        ) : <Redirect to="/privacy" replace />}
      </Route>
      <Route path={base || '/'}>
        {isLang(lang) ? <FastamorMain initialLang={lang} /> : <Redirect to={`${base}/blog`} replace />}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function Router() {
  const [location] = useLocation();
  const lang = langFromPath(location);
  return <LangRoutes lang={lang} base={lang === 'en' ? '' : `/${lang}`} />;
}

function App() {
  // React has replaced the server-rendered fallback: hide the boot loader (see index.html).
  useLayoutEffect(() => { document.getElementById("root")?.removeAttribute("data-ssr"); }, []);
  return (
    <WouterRouter>
      <LangHint />
      <Router />
    </WouterRouter>
  );
}

export default App;
