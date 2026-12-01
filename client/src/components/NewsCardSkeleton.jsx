export default function NewsCardSkeleton({ variant = 'featured' }) {
  if (variant === 'featured') {
    return (
      <div className="grid gap-8 border-b border-[#DCD8D0] pb-10 lg:grid-cols-12">
        <div className="aspect-[16/10] animate-pulse bg-[#ECE9E1] lg:col-span-7" />
        <div className="flex flex-col justify-center space-y-4 lg:col-span-5">
          <div className="h-3 w-24 animate-pulse bg-[#E4E0D6]" />
          <div className="h-9 w-full animate-pulse bg-[#E4E0D6]" />
          <div className="h-9 w-4/5 animate-pulse bg-[#E4E0D6]" />
          <div className="space-y-2 pt-2">
            <div className="h-4 w-full animate-pulse bg-[#ECE9E1]" />
            <div className="h-4 w-full animate-pulse bg-[#ECE9E1]" />
            <div className="h-4 w-3/4 animate-pulse bg-[#ECE9E1]" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 border-b border-[#DCD8D0] pb-6">
      <div className="aspect-[16/10] w-full animate-pulse bg-[#ECE9E1]" />
      <div className="h-3 w-20 animate-pulse bg-[#E4E0D6]" />
      <div className="h-6 w-11/12 animate-pulse bg-[#E4E0D6]" />
      <div className="h-4 w-full animate-pulse bg-[#ECE9E1]" />
      <div className="h-4 w-2/3 animate-pulse bg-[#ECE9E1]" />
    </div>
  );
}
