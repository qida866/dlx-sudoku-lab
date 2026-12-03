import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import Home from "./pages/Home";
import Solver from "./pages/Solver";
import AlgorithmLab from "./pages/AlgorithmLab";
import Benchmark from "./pages/Benchmark";
import Learn from "./pages/Learn";
import "./styles.css";
import { pageFromPath, pageUrl, type Page } from "./utils/routes";
function App() {
  const [page, setPage] = useState<Page | null>(() =>
      pageFromPath(window.location.pathname, import.meta.env.BASE_URL),
    ),
    [presentation, setPresentation] = useState(false);
  useEffect(() => {
    const update = () =>
      setPage(pageFromPath(window.location.pathname, import.meta.env.BASE_URL));
    window.addEventListener("popstate", update);
    return () => window.removeEventListener("popstate", update);
  }, []);
  useEffect(() => {
    document.title = `${page ?? "Page not found"} · DLX Sudoku Lab`;
  }, [page]);
  function navigate(p: string) {
    if (!(p in { Overview: 1, Solver: 1, Lab: 1, Benchmark: 1, Learn: 1 }))
      return;
    window.history.pushState(
      {},
      "",
      pageUrl(p as Page, import.meta.env.BASE_URL),
    );
    setPage(p as Page);
    window.scrollTo(0, 0);
  }
  return (
    <div className={presentation ? "app presentation" : "app"}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header>
        <button
          className="brand"
          onClick={() => navigate("Overview")}
          aria-label="DLX Sudoku Lab home"
        >
          <span className="brand-icon">
            D<span>×</span>
          </span>
          <span>
            DLX <b>Sudoku Lab</b>
            <small>ALGORITHMS, MADE VISIBLE</small>
          </span>
        </button>
        <nav aria-label="Main navigation">
          {["Overview", "Solver", "Lab", "Benchmark", "Learn"].map((n) => (
            <button
              key={n}
              aria-current={page === n ? "page" : undefined}
              onClick={() => navigate(n)}
            >
              {n}
            </button>
          ))}
        </nav>
        <button
          className="presentation-toggle"
          aria-pressed={presentation}
          onClick={() => setPresentation((v) => !v)}
        >
          {presentation ? "Exit presentation" : "Presentation mode"} ⛶
        </button>
      </header>
      <main id="main">
        {page === "Overview" ? (
          <Home navigate={navigate} />
        ) : page === "Solver" ? (
          <Solver />
        ) : page === "Lab" ? (
          <AlgorithmLab />
        ) : page === "Benchmark" ? (
          <Benchmark />
        ) : page === "Learn" ? (
          <Learn />
        ) : (
          <section className="panel">
            <h1>Page not found</h1>
            <p>Choose a page from the navigation.</p>
            <button onClick={() => navigate("Overview")}>
              Return to overview
            </button>
          </section>
        )}
      </main>
      <footer>
        <span>DLX SUDOKU LAB</span>
        <span>
          Algorithm X with Dancing Links · An interactive algorithms study
        </span>
        <span>Local-first. Open to inspection.</span>
      </footer>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
