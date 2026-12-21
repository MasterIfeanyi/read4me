const HeroArtwork = () => (
  <div className="hero-art" aria-hidden="true">
    <div className="paper-back">
      <span>THE JOURNAL OF…</span>
      {Array.from({ length: 8 }, (_, index) => (
        <i key={index} />
      ))}
    </div>
    <div className="paper-front">
      <div className="mini-kicker">PAPER NOTES &nbsp;·&nbsp; 01</div>
      <div className="mini-title">
        The idea,
        <br />
        at a glance.
      </div>
      <div className="mini-line" />
      <div className="mini-text">
        A clear starting point for understanding the research that matters.
      </div>
      <div className="mini-shape">
        <div>QUESTION</div>
        <b>→</b>
        <div>INSIGHT</div>
      </div>
      <div className="mini-footer">
        READ4ME <span>01 / 05</span>
      </div>
    </div>
    <div className="spark">✳</div>
    <div className="art-caption">ONE POINT, CLEARLY EXPLAINED.</div>
  </div>
);

const UploadControl = ({ file, onFileChange }) => (
  <>
    <label className="upload" htmlFor="paper">
      <span className="upload-icon">↥</span>
      <span>
        <strong>{file ? file.name : "Drop a paper here"}</strong>
        <small>
          {file
            ? `${(file.size / 1048576).toFixed(1)} MB · ready to read`
            : "or click to choose a PDF · up to 20 MB"}
        </small>
      </span>
      <span className="choose">Browse files</span>
    </label>
    <input
      id="paper"
      type="file"
      accept="application/pdf"
      onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
    />
  </>
);

export const Hero = ({ file, error, loading, onFileChange, onGenerate }) => (
  <section className="hero">
    <div className="hero-copy">
      <div className="kicker">
        <i /> YOUR PAPER, IN PLAIN SIGHT
      </div>
      <h1>
        Understand the paper.
        <br />
        <em>See the big picture.</em>
      </h1>
      <p>
        Turn a dense research paper into a clear summary divided across up to
        five readable cards.
      </p>
      <UploadControl file={file} onFileChange={onFileChange} />
      <button className="go" disabled={!file || loading} onClick={onGenerate}>
        {loading ? "Reading your paper…" : "Make my visual notes"}{" "}
        <span>→</span>
      </button>
      {error && <div className="error">{error}</div>}
      <div className="privacy">
        ◇ &nbsp;Your PDF is read in your browser. Only extracted text is sent
        for summarising.
      </div>
    </div>
    <HeroArtwork />
  </section>
);
