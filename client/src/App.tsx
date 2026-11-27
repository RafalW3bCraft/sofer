import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Home from "./pages/Home";
import LessonList from "./pages/LessonList";
import Alphabet from "./pages/Alphabet";
import Progress from "./pages/Progress";
const LessonPlayer = lazy(() => import("./pages/LessonPlayer"));
const Settings = lazy(() => import("./pages/Settings"));
const Practice = lazy(() => import("./pages/Practice"));

const Community = lazy(() => import("./pages/Community"));
const Messenger = lazy(() => import("./pages/Messenger"));
const Dictionary = lazy(() => import("./pages/Dictionary"));

export default function App() {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <Header />
      <main id="main" className="app-main">
        <Suspense fallback={<p role="status">Opening this learning area…</p>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/lessons" element={<LessonList />} />
            <Route path="/lessons/:lessonId" element={<LessonPlayer />} />
            <Route path="/alphabet" element={<Alphabet />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/practice" element={<Practice />} />
            <Route path="/review" element={<Practice />} />
            <Route path="/community" element={<Community />} />
            <Route path="/community/:threadId" element={<Community />} />
            <Route path="/messenger" element={<Messenger />} />
            <Route path="/dictionary" element={<Dictionary />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <footer className="app-footer">
        <small>
          sofer — learn Arabic through sentences, with an optional hybrid AI tutor.
        </small>
      </footer>
    </div>
  );
}

function NotFound() {
  return (
    <section className="page">
      <h1>Page not found</h1>
      <p>The page you were looking for does not exist.</p>
    </section>
  );
}
