export default function BlogLoading() {
  return (
    <div className="container mx-auto max-w-7xl px-4 md:px-6 lg:px-8 flex justify-center flex-col md:flex-row pt-8 md:pt-12">
      <main className="w-full">
        <div className="h-10 w-32 bg-[var(--neutral-200)] rounded animate-pulse mb-8 md:mb-12" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="w-full flex flex-wrap justify-center mb-12 md:mb-24 gap-0">
            <div className="w-full md:w-1/2 h-64 bg-[var(--neutral-200)] rounded-l-lg animate-pulse" />
            <div className="w-full md:w-1/2 h-64 bg-[var(--neutral-100)] rounded-r-lg animate-pulse" />
          </div>
        ))}
      </main>
    </div>
  );
}
