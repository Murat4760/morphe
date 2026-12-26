import TextAroundPlate from "./component";

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <TextAroundPlate
        imageSrc="/library/samples/11.webp"
        imageAlt="Small plated starter with croquettes, cured beef and a soft egg"
        plateSide="left"
        text="Crisp croquettes rest in pea sauce, with cured beef and a soft egg. The plate comes out warm, and the herbs are cut just before service. Every plate leaves the pass only after one last check by the cook."
      />
    </div>
  );
}
