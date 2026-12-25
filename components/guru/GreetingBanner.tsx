type GreetingBannerProps = {
  name: string;
  date?: string;
};

export function GreetingBanner({ name, date }: GreetingBannerProps) {
  return (
    <section className="w-full overflow-hidden rounded-xl bg-linear-to-r from-[#023E8A] to-[#00B4D8] p-5 text-white sm:p-6 md:p-8">
      <h1 className="wrap-break-word text-xl font-semibold sm:text-2xl">
        Selamat datang, {name}
      </h1>
      <p className="mt-2 text-sm text-white/85 sm:text-base">
        {date?.trim() || "Hari ini"}
      </p>
    </section>
  );
}
