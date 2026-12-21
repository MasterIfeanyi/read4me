const ResultCard = ({ card, index, totalCards, onDownload }) => (
  <article className="result-card">
    <div className="card-top">
      <span>
        {String(index + 1).padStart(2, "0")} /{" "}
        {String(totalCards).padStart(2, "0")}
      </span>
      <button
        aria-label={`Download key point ${index + 1} as JPEG`}
        onClick={onDownload}
      >
        ↓
      </button>
    </div>
    <div className="card-type">{card.section}</div>
    <p className="result-insight">{card.insight}</p>
  </article>
);

export const Results = ({ cards, onDownloadCard, onDownloadAll }) => (
  <section className="results">
    <div className="results-head">
      <div>
        <div className="kicker">
          <i /> PAPER SUMMARY · SPLIT INTO CARDS
        </div>
        <h2>
          The paper, <em>in {cards.length} cards.</em>
        </h2>
        <p>
          The summary continues from card to card. Each card holds up to 60
          words.
        </p>
      </div>
      <button className="outline" onClick={onDownloadAll}>
        Download all as JPG ↓
      </button>
    </div>
    <div className="grid">
      {cards.map((card, index) => (
        <ResultCard
          key={`${card.section}-${index}`}
          card={card}
          index={index}
          totalCards={cards.length}
          onDownload={() => onDownloadCard(card, index)}
        />
      ))}
    </div>
  </section>
);
