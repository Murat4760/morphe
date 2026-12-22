export interface StaffMember {
  name: string;
  role: string;
  imageSrc: string;
  imageAlt?: string;
  width: number;
  height: number;
}

export interface StaffDirectoryProps {
  title: string;
  description: string;
  members: StaffMember[];
}

export default function StaffDirectory({
  title,
  description,
  members,
}: StaffDirectoryProps) {
  return (
    <section className="@container w-full bg-white text-gray-900">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900">
            {title}
          </h2>
          <p className="staff-dek mt-4 text-base text-gray-600">
            {description}
          </p>
        </div>

        <ul className="mt-10 grid grid-cols-2 gap-6 @lg:grid-cols-4">
          {members.map((member) => (
            <li key={member.name}>
              <img
                alt={member.imageAlt ?? ""}
                className="aspect-[4/5] w-full rounded-lg object-cover"
                height={member.height}
                src={member.imageSrc}
                width={member.width}
              />
              <div className="mt-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  {member.name}
                </h3>
                <p className="staff-role mt-1 text-sm text-gray-600">
                  {member.role}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
