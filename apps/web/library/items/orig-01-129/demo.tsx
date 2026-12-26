import DepositBalanceCard from "./component";

const now = new Date(2027, 4, 12, 12, 0);
const paidAt = new Date(2027, 4, 4, 12, 0);
const nextDueAt = new Date(2027, 4, 18, 12, 0);
const eventAt = new Date(2027, 4, 24, 19, 0);

export default function Demo() {
  return (
    <div className="h-full w-full overflow-hidden bg-paper pb-[18%] text-ink">
      <DepositBalanceCard
        total={840}
        paid={320}
        currency="GBP"
        now={now}
        paidAt={paidAt}
        nextDueAt={nextDueAt}
        eventAt={eventAt}
        guestCount={12}
      />
    </div>
  );
}
