const processSteps = [
  {
    number: "01",
    title: "Choose a paper",
    description: "Upload a text-based PDF. It stays in your browser.",
  },
  {
    number: "02",
    title: "Get the main ideas",
    description:
      "An open source model finds up to five distinct points supported by the paper.",
  },
  {
    number: "03",
    title: "Keep what clicks",
    description: "Download each crisp, printable card as a JPEG image.",
  },
];

const ProcessStep = ({ number, title, description }) => (
  <div>
    <b>{number}</b>
    <h3>{title}</h3>
    <p>{description}</p>
  </div>
);

export const HowItWorks = () => (
  <section className="how" id="how">
    <div className="kicker">
      <i /> THE SIMPLE VERSION
    </div>
    <h2>
      From paper to <em>picture.</em>
    </h2>
    <div className="steps">
      {processSteps.map((step) => (
        <ProcessStep key={step.number} {...step} />
      ))}
    </div>
  </section>
);
