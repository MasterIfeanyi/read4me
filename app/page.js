"use client";

import { useState } from "react";
import { downloadCard } from "./lib/card-image";
import { extractPdfText } from "./lib/pdf";
import { Footer } from "./components/footer";
import { Header } from "./components/header";
import { Hero } from "./components/hero";
import { HowItWorks } from "./components/how-it-works";
import { Results } from "./components/results";

const Home = () => {
  const [file, setFile] = useState(null);
  const [cards, setCards] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (selectedFile) => {
    setFile(selectedFile);
    setCards(null);
    setError("");
  };

  const handleGenerate = async () => {
    if (!file) return;

    setLoading(true);
    setError("");
    setCards(null);

    try {
      const text = await extractPdfText(file);
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: text.slice(0, 90000),
          filename: file.name,
        }),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Could not summarize this paper.");
      }

      setCards(payload.cards.slice(0, 5));
    } catch (caughtError) {
      setError(caughtError.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCard = (card, index) =>
    downloadCard(card, index, cards?.length || 1);
  const handleDownloadAll = () => cards?.forEach(handleDownloadCard);

  return (
    <main>
      <Header />
      <Hero
        file={file}
        error={error}
        loading={loading}
        onFileChange={handleFileChange}
        onGenerate={handleGenerate}
      />
      {cards && (
        <Results
          cards={cards}
          onDownloadCard={handleDownloadCard}
          onDownloadAll={handleDownloadAll}
        />
      )}
      <HowItWorks />
      <Footer />
    </main>
  );
};

export default Home;
