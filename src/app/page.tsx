"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Tv,
  Radio,
  BarChart3,
  Calendar,
  MapPin,
  ArrowRight,
  MousePointer,
  Globe,
  User,
  MessageCircle,
  Search,
  Check,
  ChevronLeft,
  ChevronRight,
  Phone,
  Upload,
  QrCode,
} from "lucide-react";
import Image from "next/image";

const PRIMARY = "#e63946";
const PRIMARY_DARK = "#c1121f";
const PRIMARY_LIGHT = "#f24e60";
const DARK_BG = "#1a202c";
/* Jaune header (à la place du rouge sur la barre) */
const HEADER_YELLOW = "#eab308";
const BLUE_50 = "#eff6ff";
const AMBER_100 = "#fef3c7";
const LIME_100 = "#dcfce7";
const BLUE_100 = "#dbeafe";
/* Charte colorée */
const ROYAL_BLUE = "#1e3a8a";
const MEDIUM_BLUE = "#3b82f6";
const LIME_GREEN = "#22c55e";
const AMBER = "#f59e0b";

const SLIDE_IMAGES = [
  "/images/landing/jeune-jolie-femme-souriante-assise-au-bord-riviere-ayant-appel-video-ami_232070-10102-c29b0013-d35c-4854-89d6-a10012905c94.png",
  "/images/landing/vendeuse-africaine-heureuse-utilisant-son-smartphone-au-stand-fruits-leve-pouce_536628-1377-aaea7c98-f6ca-485c-8f87-ec6233f4c931.png",
  "/images/landing/journee-mondiale-sans-wi-fi-panneau-wi-fi-internet-sans-fil_760926-6880_1_-e0de3daf-484c-4a14-9d3a-fbce0a585163.png",
  "/images/landing/femme-souriante-tenant-telephone-portable-marchant-dans-rue_93675-177422-b5b21ef6-e293-4af3-9f8f-3d90699ca854.png",
  "/images/landing/meilleurs-amis-prenant-selfie-ensemble_23-2148644982_1_-fdd8b03d-4d77-4bd4-8c4a-beb2be089936.png",
];

export default function LandingPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setSlideIndex((i) => (i >= SLIDE_IMAGES.length - 1 ? 0 : i + 1));
    }, 5000);
    return () => clearInterval(t);
  }, []);

  const avantages = [
    {
      icon: MousePointer,
      title: "Facilité d'utilisation",
      desc: "Interface intuitive pour réserver vos créneaux TV et Radio en quelques clics.",
    },
    {
      icon: Globe,
      title: "Large choix de médias",
      desc: "Catalogue complet des chaînes RTNC : TV et Radio sur toute la RDC.",
    },
    {
      icon: User,
      title: "Espace Annonceur",
      desc: "Tableau de bord dédié, suivi des campagnes et validation en temps réel.",
    },
    {
      icon: MessageCircle,
      title: "Support client réactif",
      desc: "Équipe à votre écoute pour vous accompagner dans vos campagnes.",
    },
  ];

  const commentCaMarche = [
    { step: 1, icon: Search, title: "Recherche facile", desc: "Trouvez la chaîne TV ou Radio idéale pour votre campagne.", color: AMBER },
    { step: 2, icon: MousePointer, title: "Planifiez votre campagne", desc: "Consultez le plan média 30 jours et sélectionnez vos créneaux.", color: AMBER },
    { step: 3, icon: Upload, title: "Lancez votre campagne", desc: "Réservez, uploadez vos spots et validez en quelques étapes.", color: AMBER },
    { step: 4, icon: QrCode, title: "Suivez vos résultats", desc: "Validation censure, diffusion et suivi en temps réel.", color: LIME_GREEN },
  ];

  const stats = [
    { icon: User, label: "Annonceurs", value: "48+" },
    { icon: MapPin, label: "Chaînes", value: "144+" },
    { icon: Radio, label: "Radio", value: "24+" },
    { icon: Tv, label: "Chaînes TV", value: "12+" },
  ];

  return (
    <div className="min-h-screen" style={{ background: BLUE_50 }}>
      {/* Header - design type capture 1 : logo, nav centre, contact + boutons à droite */}
      <header
        className="flex flex-wrap items-center justify-between gap-4 border-b px-6 py-4 md:px-8"
        style={{ background: HEADER_YELLOW, borderBottomColor: "rgba(0,0,0,0.2)" }}
      >
        <div className="flex shrink-0 items-center">
          <Image
            src="/Logo-Rtnc.png"
            alt="RTNC Ad Manager"
            width={160}
            height={48}
            className="brightness-0 invert"
            style={{ width: "auto", height: "48px" }}
            priority
          />
        </div>
        <nav className="flex flex-1 items-center justify-center gap-8">
          <Link
            href="/#"
            className="text-sm font-medium no-underline transition hover:underline hover:opacity-90 md:text-base"
            style={{ color: "#1a1a2c" }}
          >
            Accueil
          </Link>
          <Link
            href="#avantages"
            className="text-sm font-medium no-underline transition hover:underline hover:opacity-90 md:text-base"
            style={{ color: "#1a1a2c" }}
          >
            Avantages
          </Link>
          <Link
            href="#comment-ca-marche"
            className="text-sm font-medium no-underline transition hover:underline hover:opacity-90 md:text-base"
            style={{ color: "#1a1a2c" }}
          >
            Comment ça marche
          </Link>
        </nav>
        <div className="flex shrink-0 items-center gap-4">
          <a
            href="tel:+243859114113"
            className="flex items-center gap-2 text-sm font-medium no-underline md:text-base"
            style={{ color: "#1a1a2c" }}
          >
            <Phone size={18} className="shrink-0" style={{ color: "#1a1a2c" }} />
            <span style={{ color: "#1a1a2c" }}>+243 859 114 113</span>
          </a>
          <Link
            href="/login"
            className="btn-fill-hover flex items-center gap-2 rounded-full border-2 border-gray-800 px-4 py-2 text-sm font-medium no-underline hover:scale-105"
            style={{ color: "#1a1a2c", borderColor: "#1a1a2c" }}
          >
            <User size={18} className="shrink-0" style={{ color: "#1a1a2c" }} />
            <span style={{ color: "#1a1a2c" }}>Connexion</span>
          </Link>
          <Link
            href="/register"
            className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold no-underline transition duration-200 hover:scale-105"
            style={{ background: "#1a1a2c", color: HEADER_YELLOW }}
          >
            Mon compte
          </Link>
        </div>
      </header>

      {/* Hero - Images en slide en arrière-plan, bas légèrement arrondi */}
      <section className="relative overflow-hidden rounded-b-3xl px-6 py-16 text-center text-white md:rounded-b-[2rem] md:py-24">
        {/* Images en slide (background) */}
        <div className="absolute inset-0">
          <div
            className="flex h-full transition-transform duration-700 ease-out"
            style={{ transform: `translateX(-${slideIndex * 100}%)` }}
          >
            {SLIDE_IMAGES.map((src) => (
              <div key={src} className="min-h-full min-w-full shrink-0">
                <img
                  src={src}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
          {/* Overlay sombre léger pour lisibilité du texte sur toutes les images */}
          <div
            className="absolute inset-0 bg-black/35"
            aria-hidden
          />
        </div>
        {/* Contenu hero (au-dessus) */}
        <div className="relative z-10">
        <h1
          className="animate-fade-in-up mx-auto mb-6 max-w-4xl text-3xl font-bold leading-tight md:text-4xl lg:text-5xl"
          style={{ textShadow: "0 2px 8px rgba(0,0,0,0.7), 0 4px 16px rgba(0,0,0,0.5)" }}
        >
          Votre pub à l&apos;antenne, en quelques clics
        </h1>
        <p
          className="animate-fade-in-up animate-delay-100 mx-auto mb-10 max-w-2xl text-lg text-white opacity-0"
          style={{ textShadow: "0 1px 4px rgba(0,0,0,0.8), 0 2px 8px rgba(0,0,0,0.6)" }}
        >
          Réservez vos créneaux publicitaires sur les chaînes TV et Radio. Plan média 30 jours, tarification dynamique, validation et censure intégrées.
        </p>

        {/* Barre de recherche */}
        <div className="animate-fade-in-up animate-delay-200 mx-auto flex max-w-2xl flex-col gap-3 opacity-0 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              placeholder="Tapez le nom de la chaîne..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border-0 bg-white py-3 pl-12 pr-4 text-gray-900 shadow-lg transition placeholder:text-gray-500 focus:ring-2 focus:ring-white/50 focus:ring-offset-2"
            />
          </div>
          <Link
            href="/catalogue"
            className="btn-fill-hover flex items-center justify-center gap-2 rounded-lg border-2 border-white bg-white/10 px-6 py-3 font-semibold backdrop-blur transition duration-300 visited:bg-white/20 visited:text-white"
            style={{ color: "white" }}
          >
            Rechercher
          </Link>
        </div>

        {/* Filtres catégories */}
        <div className="animate-fade-in-up animate-delay-300 mt-8 flex flex-wrap justify-center gap-3 opacity-0">
          {["TV", "Radio"].map((cat) => (
            <Link
              key={cat}
              href={`/catalogue?type=${cat}`}
              className="btn-fill-hover rounded-full border-2 border-white/90 bg-black/20 px-5 py-2 text-sm font-medium backdrop-blur hover:scale-105"
              style={{ color: "white", textShadow: "0 1px 3px rgba(0,0,0,0.7)" }}
            >
              {cat}
            </Link>
          ))}
        </div>
        {/* Contrôles slide */}
        <div className="animate-fade-in-up animate-delay-400 mt-10 flex items-center justify-center gap-4 opacity-0">
          <button
            type="button"
            onClick={() => setSlideIndex((i) => (i === 0 ? SLIDE_IMAGES.length - 1 : i - 1))}
            className="rounded-full bg-black/30 p-2 backdrop-blur transition duration-200 hover:scale-110 hover:bg-black/50"
            aria-label="Précédent"
          >
            <ChevronLeft size={24} />
          </button>
          <div className="flex gap-2">
            {SLIDE_IMAGES.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setSlideIndex(i)}
                className={`h-2 w-2 rounded-full transition-colors ${
                  i === slideIndex ? "bg-white" : "bg-white/50"
                }`}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setSlideIndex((i) => (i === SLIDE_IMAGES.length - 1 ? 0 : i + 1))}
            className="rounded-full bg-black/30 p-2 backdrop-blur transition duration-200 hover:scale-110 hover:bg-black/50"
            aria-label="Suivant"
          >
            <ChevronRight size={24} />
          </button>
        </div>
        </div>
      </section>

      {/* Nos Avantages - fond vert clair */}
      <section id="avantages" className="px-6 py-20" style={{ background: LIME_100 }}>
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-16 text-center text-3xl font-bold transition duration-300 hover:opacity-80" style={{ color: ROYAL_BLUE }}>
            Nos Avantages
          </h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {avantages.map((a) => (
              <div key={a.title} className="text-center transition duration-300 hover:-translate-y-1 hover:opacity-95">
                <div
                  className="step-icon-halo-green mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full transition duration-300 hover:scale-110"
                  style={{ background: `${LIME_GREEN}30` }}
                >
                  <a.icon size={28} style={{ color: ROYAL_BLUE }} />
                </div>
                <h3 className="mb-2 font-semibold text-gray-900">{a.title}</h3>
                <p className="text-gray-700">{a.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* De la réservation à la certification - fond ambre */}
      <section className="px-6 py-20" style={{ background: AMBER_100 }}>
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <div>
            <h2 className="mb-6 text-3xl font-bold text-gray-900">
              De la réservation à la certification : pilotez vos{" "}
              <span className="text-gray-900">chaînes</span> en temps réel
            </h2>
            <ul className="mb-8 space-y-4">
              {[
                "Catalogue complet des chaînes TV et Radio RTNC",
                "Plan média 30 jours : créneaux libres, vendus ou en attente",
                "Workflow validation et censure intégré",
                "Suivi en temps réel de vos campagnes",
              ].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <Check className="h-5 w-5 shrink-0" style={{ color: LIME_GREEN }} />
                  <span className="text-gray-800">{item}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/register"
              className="btn-solid-hover inline-flex items-center gap-2 rounded-lg px-6 py-3 font-semibold text-white transition duration-200 hover:scale-[1.02]"
              style={{ background: ROYAL_BLUE }}
            >
              En savoir plus
              <ArrowRight size={18} />
            </Link>
          </div>
          <div className="relative overflow-hidden rounded-xl shadow-xl transition duration-300 hover:shadow-2xl">
            <img
              src="/images/landing/jeune-jolie-femme-souriante-assise-au-bord-riviere-ayant-appel-video-ami_232070-10102-c29b0013-d35c-4854-89d6-a10012905c94.png"
              alt="Chaînes TV et Radio"
              className="h-80 w-full object-cover transition duration-500 md:h-96 hover:scale-105"
            />
            <div
              className="absolute bottom-4 left-4 right-4 rounded-lg bg-white p-4 shadow-lg"
              style={{ color: DARK_BG }}
            >
              <div className="mb-2 flex items-center gap-2">
                <MapPin size={18} style={{ color: PRIMARY }} />
                <span className="font-semibold">RTNC 1 - Kinshasa</span>
              </div>
              <p className="mb-3 text-sm text-gray-600">TV | Kinshasa</p>
              <Link
                href="/catalogue"
                className="btn-solid-hover inline-block rounded-lg px-4 py-2 text-sm font-semibold text-white transition duration-200 hover:scale-105"
                style={{ background: PRIMARY }}
              >
                Réserver
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Chaînes disponibles - fond bleu clair */}
      <section className="px-6 py-20" style={{ background: BLUE_50 }}>
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">
              Chaînes <span style={{ color: MEDIUM_BLUE }}>disponibles</span>
            </h2>
            <div className="flex gap-2">
              <button className="rounded-full bg-gray-200 p-2 hover:bg-gray-300">
                <ChevronLeft size={20} />
              </button>
              <button className="rounded-full bg-gray-200 p-2 hover:bg-gray-300">
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { id: "RTNC1", type: "TV", price: "1200", location: "Kinshasa", embedUrl: "https://www.youtube.com/embed/6MCeIcTFmAU" },
              { id: "RTNC2", type: "TV", price: "980", location: "Kinshasa", embedUrl: "https://www.youtube.com/embed/1hip9vBQloo" },
              { id: "RTNC Radio", type: "Radio", price: "640", location: "Lubumbashi", embedUrl: "https://www.youtube.com/embed/IeMoSsPUyDg" },
            ].map((ch) => (
              <div key={ch.id} className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                <div className="relative h-48 min-h-[12rem] overflow-hidden bg-gray-100 transition duration-300 hover:bg-gray-200">
                  <span
                    className="absolute left-3 top-3 z-10 rounded px-2 py-1 text-xs font-semibold text-white"
                    style={{ background: LIME_GREEN }}
                  >
                    Disponible
                  </span>
                  {ch.embedUrl ? (
                    <iframe
                      src={ch.embedUrl}
                      title={`Aperçu ${ch.id}`}
                      className="absolute inset-0 h-full w-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <iframe
                      title={`Aperçu ${ch.id}`}
                      srcDoc={`<html><body style="margin:0;background:linear-gradient(135deg,#f3f4f6,#e5e7eb);display:flex;align-items:center;justify-content:center;height:100%;font-family:system-ui,sans-serif;color:#6b7280;font-size:14px;">Aperçu direct – ${ch.id}</body></html>`}
                      className="absolute inset-0 h-full w-full border-0"
                    />
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900">{ch.id}</h3>
                  <p className="text-sm text-gray-600">{ch.location}</p>
                  <p className="mt-2 font-bold" style={{ color: MEDIUM_BLUE }}>
                    {ch.price} USD/jour
                  </p>
                  <Link
                    href="/catalogue"
                    className="mt-3 block w-full rounded-lg border-2 border-gray-800 py-2 text-center text-sm font-semibold text-gray-800 transition duration-200 hover:scale-[1.02] hover:bg-gray-100"
                  >
                    Réserver
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comment ça marche - fond bleu royal, texte blanc */}
      <section id="comment-ca-marche" className="px-6 py-20 text-white" style={{ background: ROYAL_BLUE }}>
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-4 text-center text-3xl font-bold">
            Comment ça marche ?
          </h2>
          <p className="mx-auto mb-16 max-w-2xl text-center text-white/90">
            Quatre étapes pour lancer vos campagnes sur les chaînes RTNC.
          </p>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {commentCaMarche.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="text-center transition duration-300 hover:-translate-y-1">
                  <div className="step-icon-halo mb-4 mx-auto flex h-16 w-16 items-center justify-center rounded-full transition duration-300 hover:scale-110" style={{ background: item.color }}>
                    <Icon size={28} className="text-white" strokeWidth={2.5} />
                  </div>
                  <h3 className="mb-2 font-semibold" style={item.color === LIME_GREEN ? { color: LIME_GREEN } : undefined}>{item.title}</h3>
                  <p className="text-white/85">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Monétisez votre audience - fond vert très clair */}
      <section className="px-6 py-20" style={{ background: LIME_100 }}>
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <div className="relative overflow-hidden rounded-xl transition duration-300 hover:shadow-xl">
            <img
              src="/images/landing/journee-mondiale-sans-wi-fi-panneau-wi-fi-internet-sans-fil_760926-6880_1_-e0de3daf-484c-4a14-9d3a-fbce0a585163.png"
              alt="Partenaire média"
              className="h-96 w-full object-cover transition duration-500 hover:scale-105"
            />
            <div
              className="absolute bottom-4 left-4 max-w-xs rounded-lg p-4 text-white"
              style={{ background: DARK_BG }}
            >
              <p className="font-semibold">
                Monétisez votre audience en tant que média
              </p>
              <span
                className="mt-2 inline-block rounded px-2 py-1 text-sm font-bold"
                style={{ background: PRIMARY }}
              >
                +50
              </span>
            </div>
          </div>
          <div>
            <h2 className="mb-6 text-3xl font-bold text-gray-900">
              <span style={{ color: ROYAL_BLUE }}>Monétisez votre audience</span> et vos espaces
            </h2>
            <ul className="mb-8 space-y-4">
              {[
                "Rejoignez le réseau RTNC Ad Manager",
                "Exposez vos créneaux TV et Radio aux annonceurs",
                "Gérez vos réservations en temps réel",
                "Validation et certification intégrées",
              ].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <Check className="h-5 w-5 shrink-0" style={{ color: LIME_GREEN }} />
                  <span className="text-gray-800">{item}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/register"
              className="btn-solid-hover inline-flex items-center gap-2 rounded-lg px-6 py-3 font-semibold text-white transition duration-200 hover:scale-[1.02]"
              style={{ background: ROYAL_BLUE }}
            >
              Devenir Partenaire
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Ne ratez aucune opportunité - fond ambre */}
      <section className="px-6 py-20" style={{ background: AMBER_100 }}>
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <div>
            <h2 className="mb-6 text-3xl font-bold text-gray-900">
              Ne ratez aucune <span style={{ color: ROYAL_BLUE }}>opportunité</span> à Kinshasa.
            </h2>
            <ul className="mb-8 space-y-4">
              {[
                "Créneaux premium aux heures de grande écoute",
                "Tarifs compétitifs et transparents",
                "Plan média 30 jours en temps réel",
              ].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <Check className="h-5 w-5 shrink-0" style={{ color: LIME_GREEN }} />
                  <span className="text-gray-800">{item}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/catalogue"
              className="btn-solid-hover inline-block rounded-lg px-6 py-3 font-semibold text-white transition duration-200 hover:scale-[1.02]"
              style={{ background: ROYAL_BLUE }}
            >
              Toutes les offres
            </Link>
          </div>
          <div
            className="rounded-xl p-8 text-white transition duration-300 hover:shadow-xl"
            style={{ background: DARK_BG }}
          >
            <h3 className="mb-4 text-2xl font-bold">Campagne Saint Valentin</h3>
            <p className="mb-4 text-3xl font-bold" style={{ color: PRIMARY }}>
              1 000 $
            </p>
            <span
              className="mb-4 inline-block rounded px-2 py-1 text-sm font-semibold text-white"
              style={{ background: LIME_GREEN }}
            >
              20% OFF
            </span>
            <Link
              href="/catalogue"
              className="btn-fill-primary mt-4 block w-fit rounded-lg border-2 px-4 py-2 text-center font-semibold transition duration-200 hover:scale-105"
              style={{ borderColor: PRIMARY, color: PRIMARY }}
            >
              Voir l&apos;offre
            </Link>
          </div>
        </div>
      </section>

      {/* La meilleure plateforme - fond bleu très clair */}
      <section className="px-6 py-20" style={{ background: BLUE_100 }}>
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-16 text-center text-3xl font-bold text-gray-900">
            La <span style={{ color: ROYAL_BLUE }}>meilleure plateforme</span> pour votre campagne d&apos;achat média
          </h2>
          <div className="grid gap-12 md:grid-cols-2">
            <div>
              <h3 className="mb-4 font-semibold text-gray-900">Vision claire</h3>
              <p className="mb-8 text-gray-600">
                Consultez le plan média 30 jours de chaque chaîne. Créneaux libres, vendus ou en attente de validation en un coup d&apos;œil.
              </p>
              <h3 className="mb-4 font-semibold text-gray-900">Optimisation des coûts</h3>
              <p className="text-gray-600">
                Tarification dynamique selon les tranches horaires. Réservez aux meilleurs moments pour maximiser votre ROI.
              </p>
            </div>
            <div>
              <h3 className="mb-4 font-semibold text-gray-900">Campagnes personnalisées</h3>
              <p className="mb-8 text-gray-600">
                Sélectionnez vos chaînes TV et Radio, uploadez vos spots, validez. Workflow censure intégré pour une diffusion conforme.
              </p>
              <h3 className="mb-4 font-semibold text-gray-900">Suivi en temps réel</h3>
              <p className="text-gray-600">
                Tableau de bord, historique et notifications. Gardez le contrôle de vos campagnes à tout moment.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Analyses & Tendances - fond bleu royal, texte blanc */}
      <section className="px-6 py-20 text-white" style={{ background: ROYAL_BLUE }}>
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <div className="overflow-hidden rounded-xl transition duration-300 hover:shadow-xl">
            <img
              src="/images/landing/vendeuse-africaine-heureuse-utilisant-son-smartphone-au-stand-fruits-leve-pouce_536628-1377-aaea7c98-f6ca-485c-8f87-ec6233f4c931.png"
              alt="Médias Kinshasa"
              className="h-80 w-full object-cover transition duration-500 hover:scale-105"
            />
          </div>
          <div>
            <h2 className="mb-4 text-2xl font-bold">
              <span style={{ color: AMBER }}>Analyses & Tendances</span> Pub
            </h2>
            <h3 className="mb-4 text-xl font-semibold text-white/95">
              TV & Radio vs Digital : le duel de l&apos;attention à Kinshasa
            </h3>
            <p className="mb-6 text-white/85">
              Découvrez comment les chaînes TV et Radio RTNC captent l&apos;attention des audiences congolaises. Études de cas, tendances et recommandations pour optimiser vos campagnes.
            </p>
            <Link
              href="/register"
              className="btn-solid-hover inline-block rounded-lg px-6 py-3 font-semibold text-white transition duration-200 hover:scale-[1.02]"
              style={{ background: AMBER }}
            >
              Lire l&apos;article
            </Link>
          </div>
        </div>
      </section>

      {/* Un réseau étendu - fond vert vif */}
      <section className="px-6 py-20 text-white" style={{ background: LIME_GREEN }}>
        <div className="mx-auto max-w-6xl text-center">
          <h2 className="mb-4 text-3xl font-bold">
            Un <span style={{ color: HEADER_YELLOW, textShadow: "0 1px 2px rgba(0,0,0,0.25), 0 0 1px rgba(0,0,0,0.4)" }}>réseau étendu</span> sur toute la RDC
          </h2>
          <p className="mx-auto mb-16 max-w-2xl text-white/90">
            Chaînes TV et Radio RTNC couvrant les principales villes de la République Démocratique du Congo.
          </p>
          <div
            className="grid gap-6 rounded-xl p-8 text-white sm:grid-cols-2 lg:grid-cols-4"
            style={{ background: "rgba(0,0,0,0.2)" }}
          >
            {stats.map((s) => (
              <div key={s.label} className="transition duration-300 hover:scale-105">
                <div
                  className="mb-3 flex justify-center"
                  style={{ color: HEADER_YELLOW }}
                >
                  <s.icon size={32} />
                </div>
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-sm text-white/80">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Newsletter - fond bleu moyen */}
      <section
        className="px-6 py-16 text-white"
        style={{ background: MEDIUM_BLUE }}
      >
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="mb-4 text-2xl font-bold">Ne ratez aucune opportunité</h2>
          <p className="mb-6 text-gray-300">
            Inscrivez-vous pour recevoir nos offres et actualités.
          </p>
          <form className="flex gap-3" onSubmit={(e) => e.preventDefault()}>
            <input
              type="email"
              placeholder="Votre email pro..."
              className="flex-1 rounded-lg border-0 bg-white/10 px-4 py-3 text-white placeholder:text-gray-400 focus:ring-2 focus:ring-white/50"
            />
            <button
              type="submit"
              className="btn-solid-hover rounded-lg px-6 py-3 font-semibold text-white transition duration-200 hover:scale-105"
              style={{ background: PRIMARY }}
            >
              S&apos;inscrire
            </button>
          </form>
        </div>
      </section>

      {/* Footer - bleu royal foncé */}
      <footer
        className="px-6 py-16 text-white"
        style={{ background: "#0f172a" }}
      >
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 grid gap-12 md:grid-cols-4">
            <div>
              <Image
                src="/Logo-Rtnc.png"
                alt="RTNC"
                width={100}
                height={30}
                className="mb-4 brightness-0 invert"
                style={{ width: "auto", height: "auto" }}
              />
              <p className="text-sm text-gray-400">
                Plateforme de régie publicitaire TV et Radio. Réservez vos créneaux en temps réel.
              </p>
            </div>
            <div>
              <h4 className="mb-4 font-semibold">Produits</h4>
              <nav className="flex flex-col gap-2 text-gray-400">
                <Link href="/catalogue" className="transition hover:text-white">Catalogue chaînes</Link>
                <Link href="/campagne" className="transition hover:text-white">Lancer une campagne</Link>
                <Link href="/carte" className="transition hover:text-white">Carte interactive</Link>
              </nav>
            </div>
            <div>
              <h4 className="mb-4 font-semibold">Entreprise</h4>
              <nav className="flex flex-col gap-2 text-gray-400">
                <Link href="/login" className="transition hover:text-white">Connexion</Link>
                <Link href="/register" className="transition hover:text-white">Inscription</Link>
                <Link href="/support" className="transition hover:text-white">Support</Link>
              </nav>
            </div>
            <div>
              <h4 className="mb-4 font-semibold">Newsletter</h4>
              <form onSubmit={(e) => e.preventDefault()} className="flex gap-2">
                <input
                  type="email"
                  placeholder="Votre email..."
                  className="flex-1 rounded border-0 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-gray-500"
                />
                <button
                  type="submit"
                  className="btn-solid-hover rounded px-4 py-2 text-sm font-semibold text-white transition duration-200 hover:scale-105"
                  style={{ background: PRIMARY }}
                >
                  OK
                </button>
              </form>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-sm text-gray-500">
            © 2026 RTNC Ad Manager. Tous droits réservés. | <Link href="/mentions-legales" className="transition hover:text-white">Mentions légales</Link> | <Link href="/cgu" className="transition hover:text-white">CGU</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
