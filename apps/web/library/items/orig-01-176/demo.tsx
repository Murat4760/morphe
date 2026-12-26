import ChairsUpClosedPage from "./component";

export default function Demo() {
  return (
    <div className="h-full w-full overflow-hidden pb-[20%]" style={{ boxSizing: "border-box" }}>
      <ChairsUpClosedPage reopeningDate="Friday, 9 January" phone="020 7946 0018" />
    </div>
  );
}
