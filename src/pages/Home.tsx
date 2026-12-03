export default function Home({ navigate }: { navigate: (s: string) => void }) {
  return (
    <>
      <div className="hero">
        <div>
          <p className="eyebrow">ALGORITHM X / DANCING LINKS</p>
          <h1>
            The elegance
            <br />
            of undoing.
          </h1>
          <p className="hero-copy">
            A Sudoku is a system of constraints.
            <br />
            Explore how reversible links turn that system into a search you can
            see, explain and measure.
          </p>
          <div className="actions">
            <button className="primary" onClick={() => navigate("Lab")}>
              Explore the algorithm <span>↗</span>
            </button>
            <button onClick={() => navigate("Solver")}>
              Open Sudoku solver →
            </button>
          </div>
          <div className="hero-note">
            <span className="status-dot" /> Interactive research platform · runs
            entirely in your browser
          </div>
        </div>
        <div className="hero-visual">
          <div className="diagram-caption">
            THE EXACT COVER MODEL <span>01—04</span>
          </div>
          <div className="candidate-card">
            <span>CANDIDATE PLACEMENT</span>
            <strong>r1 · c3 · 4</strong>
          </div>
          <div className="connector" />
          <div className="constraint-cards">
            {["Cell", "Row–digit", "Column–digit", "Box–digit"].map((s, i) => (
              <div key={s}>
                <small>0{i + 1}</small>
                <strong>{s}</strong>
                <span>covered exactly once</span>
              </div>
            ))}
          </div>
          <p>One decision connects four constraints.</p>
        </div>
      </div>
      <div className="stat-strip">
        <div>
          <strong>729</strong>
          <span>candidate rows</span>
        </div>
        <div>
          <strong>324</strong>
          <span>constraint columns</span>
        </div>
        <div>
          <strong>2,916</strong>
          <span>sparse data nodes</span>
        </div>
        <div>
          <strong>6</strong>
          <span>algorithm configurations</span>
        </div>
      </div>
      <section className="home-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">THE RESEARCH QUESTIONS</p>
            <h2>Beyond finding the answer.</h2>
          </div>
          <p>
            Separate the power of a heuristic
            <br />
            from the efficiency of a data structure.
          </p>
        </div>
        <div className="research-cards">
          {[
            [
              "01",
              "What do the links change?",
              "Compare conventional Algorithm X with DLX under the same column strategy. Hypothesis: reversible links reduce update overhead.",
            ],
            [
              "02",
              "Which choice comes first?",
              "Compare first-column and minimum-size selection. Hypothesis: the most constrained column reduces unnecessary branches.",
            ],
            [
              "03",
              "Does fewer mean faster?",
              "Compare fixed-order backtracking, MRV, Algorithm X and DLX. Hypothesis: runtime also depends on preprocessing and candidate computation.",
            ],
          ].map(([n, t, d]) => (
            <article key={n}>
              <span className="number">{n}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
      </section>
      <div className="home-bottom">
        <div>
          <h2>Watch a dead end become a lesson.</h2>
          <p>
            Small exact-cover examples expose cover, conflict removal and the
            reverse order of uncover.
          </p>
        </div>
        <button onClick={() => navigate("Lab")}>Enter the lab →</button>
      </div>
    </>
  );
}
