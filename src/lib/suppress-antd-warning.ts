/**
 * Supprime l'avertissement antd v5 / React 19 dans la console.
 * Le patch @ant-design/v5-patch-for-react-19 gère la compatibilité,
 * mais antd affiche parfois encore l'avertissement.
 * On recouvre l'intercept Next.js devtools en repatchant après leur setup.
 */
if (typeof window !== "undefined") {
  const shouldSuppress = (args: unknown[]) => {
    const str = args.map((a) => String(a ?? "")).join(" ");
    return str.includes("antd: compatible") || str.includes("antd v5 support React");
  };

  const patch = () => {
    const ow = console.warn;
    const oe = console.error;
    console.warn = (...args: unknown[]) => {
      if (shouldSuppress(args)) return;
      ow.apply(console, args);
    };
    console.error = (...args: unknown[]) => {
      if (shouldSuppress(args)) return;
      oe.apply(console, args);
    };
  };

  patch();
  // Next.js devtools s'initialise après hydration — repatcher pour passer devant
  const repatch = () => patch();
  window.addEventListener("load", repatch);
  const t = setInterval(repatch, 200);
  setTimeout(() => {
    clearInterval(t);
    window.removeEventListener("load", repatch);
  }, 2000);
}
