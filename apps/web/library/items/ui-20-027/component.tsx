export interface CourseTitleRuleProps {
  title: string;
}

export default function CourseTitleRule({ title }: CourseTitleRuleProps) {
  return (
    <span className="flex items-center">
      <span className="shrink-0 pe-4 text-gray-900">{title}</span>

      <span className="h-px flex-1 bg-gray-300"></span>
    </span>
  );
}
