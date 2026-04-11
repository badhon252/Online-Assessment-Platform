import Image from "next/image";

interface EmptyStateProps {
  title: string;
  description: string;
  imageSrc?: string;
  imageAlt?: string;
  children?: React.ReactNode;
}

export default function EmptyState({
  title,
  description,
  imageSrc,
  imageAlt = "No data available",
  children,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border bg-white py-20">
      {imageSrc && (
        <div className="mb-4 flex h-20 w-24 items-center justify-center">
          <Image src={imageSrc} alt={imageAlt} width={96} height={80} />
        </div>
      )}
      <h3 className="mb-2 text-lg font-semibold text-heading">{title}</h3>
      <p className="text-sm text-body">{description}</p>
      {children}
    </div>
  );
}
