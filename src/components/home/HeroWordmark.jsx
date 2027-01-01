import { Image } from "@/components/ui/image";

// The artwork sits on pure black; the blend mode drops that black out against the page.
export default function HeroWordmark() {
  return (
    <div
      aria-hidden="true"
      className="relative aspect-[1336/586] w-full max-w-2xl select-none mix-blend-screen"
    >
      <Image
        src="https://base44.app/api/apps/6b024dc75191b06f08c1b92c/files/mp/public/6b024dc75191b06f08c1b92c/947a8cb3a4521b78e8a1eebef72012aa_parenti-digital-wordmark.png"
        alt=""
        className="absolute inset-0 h-full w-full object-contain"
        fittingType="fit"
        loading="eager"
        fetchPriority="high"
      />
    </div>
  );
}