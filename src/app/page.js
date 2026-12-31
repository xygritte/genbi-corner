export default function Home() {
  return (
    <main className="relative flex min-h-[calc(100dvh-10rem)] items-end overflow-hidden bg-foreground text-white md:min-h-[36rem]">
      <span className="pita absolute right-6 top-0 h-[38%] w-12 md:right-[12%] md:h-96 md:w-24" />
      <div className="wadah pb-12 md:pb-24">
        <h1 className="text-[clamp(3.25rem,17vw,10rem)] font-extrabold leading-[0.9]">BI<br />Corner</h1>
        <p className="mt-4 max-w-[16rem] text-lg leading-snug sm:max-w-none sm:text-2xl">Universitas Darussalam Gontor</p>
      </div>
    </main>
  );
}
