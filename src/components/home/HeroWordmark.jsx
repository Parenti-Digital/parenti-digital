// A plain <img> with pre-sized files, so the server's HTML already points at the
// right one and the browser fetches it first.
// The artwork sits on pure black; the blend mode drops that black out against the page.
export default function HeroWordmark() {
  return (
    <img
      src="/wordmark-1336.webp"
      srcSet="/wordmark-760.webp 760w, /wordmark-1336.webp 1336w"
      sizes="(min-width: 712px) 672px, calc(100vw - 40px)"
      width={1336}
      height={586}
      alt=""
      loading="eager"
      fetchPriority="high"
      className="h-auto w-full max-w-2xl select-none mix-blend-screen"
    />
  );
}