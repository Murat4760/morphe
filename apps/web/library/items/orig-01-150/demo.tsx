import PromisedActualTimes from "./component";

const pickups = [
  { id: "p1", promised: "17:50", ready: "17:45" },
  { id: "p2", promised: "18:00", ready: "18:00" },
  { id: "p3", promised: "18:10", ready: "18:16" },
  { id: "p4", promised: "18:20", ready: "18:18" },
  { id: "p5", promised: "18:30", ready: "18:30" },
  { id: "p6", promised: "18:40", ready: "18:36" },
  { id: "p7", promised: "18:50", ready: "18:58" },
  { id: "p8", promised: "19:00", ready: "19:00" },
  { id: "p9", promised: "19:10", ready: "19:06" },
  { id: "p10", promised: "19:20", ready: "19:20" },
];

export default function Demo() {
  return (
    <div className="h-full w-full pb-14">
      <PromisedActualTimes pickups={pickups} />
    </div>
  );
}
