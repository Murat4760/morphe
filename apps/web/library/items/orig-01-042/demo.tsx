import ChalkLetteringTitle from "./component";

export default function Demo() {
  return (
    <div className="h-full w-full overflow-hidden">
      <ChalkLetteringTitle
        eyebrow="Chalkboard"
        title="Today’s specials"
        note="Lentil soup · chicken rice · pear tart"
        detail="Served 12:00 to 15:00"
      />
    </div>
  );
}
