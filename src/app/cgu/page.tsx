"use client";

import Link from "next/link";

const ROYAL_BLUE = "#1e3a8a";

export default function CGUPage() {
  return (
    <div className="min-h-screen bg-[#f0f2f5]">
      <header
        className="border-b px-6 py-4"
        style={{ background: ROYAL_BLUE }}
      >
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <Link
            href="/"
            className="text-sm font-medium text-white/90 transition hover:text-white"
          >
            ← Retour à l&apos;accueil
          </Link>
          <Link
            href="/"
            className="text-lg font-bold text-white"
          >
            RTNC Ad Manager
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-12">
        <h1 className="mb-8 text-3xl font-bold text-gray-900">
          Conditions générales d&apos;utilisation (CGU)
        </h1>
        <p className="mb-8 text-sm text-gray-500">
          Dernière mise à jour : février 2026
        </p>

        <div className="space-y-10 text-gray-700">
          <section>
            <h2 className="mb-3 text-xl font-semibold text-gray-900">
              1. Objet
            </h2>
            <p>
              Les présentes Conditions Générales d&apos;Utilisation (CGU) régissent l&apos;accès et
              l&apos;utilisation de la plateforme <strong>RTNC Ad Manager</strong>, service de
              réservation de créneaux publicitaires sur les chaînes TV et Radio RTNC. En
              créant un compte ou en utilisant le service, vous acceptez sans réserve les
              présentes CGU.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-gray-900">
              2. Description du service
            </h2>
            <p>
              RTNC Ad Manager permet aux annonceurs et agences de consulter l&apos;inventaire des
              chaînes RTNC, de réserver des créneaux publicitaires, de planifier des campagnes
              et de suivre leurs diffusions. Les fonctionnalités détaillées (plan média 30
              jours, tarification, validation et censure) sont décrites sur le site.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-gray-900">
              3. Inscription et compte utilisateur
            </h2>
            <p>
              L&apos;utilisation de certaines fonctionnalités nécessite la création d&apos;un compte.
              Vous vous engagez à fournir des informations exactes et à maintenir la
              confidentialité de vos identifiants. Vous êtes responsable des actions
              effectuées depuis votre compte. RTNC Ad Manager se réserve le droit de
              suspendre ou résilier un compte en cas de manquement aux présentes CGU.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-gray-900">
              4. Réservations et campagnes
            </h2>
            <p>
              Les réservations et campagnes sont soumises à la disponibilité des créneaux et
              aux règles de validation (censure, délais). Les tarifs affichés sont indicatifs
              et peuvent être ajustés selon les conditions en vigueur. La confirmation
              définitive d&apos;une réservation intervient après validation par la régie RTNC.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-gray-900">
              5. Obligations de l&apos;utilisateur
            </h2>
            <p>
              Vous vous engagez à utiliser le service de manière licite, à ne pas porter
              atteinte aux droits des tiers ni à la réputation de RTNC, et à ne pas tenter
              d&apos;accéder à des parties du système non autorisées. Les contenus publicitaires
              que vous soumettez doivent respecter la réglementation et les règles de censure
              en vigueur.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-gray-900">
              6. Propriété intellectuelle et contenus
            </h2>
            <p>
              La plateforme, son design et ses logiciels restent la propriété de RTNC ou de
              ses partenaires. Vous conservez la propriété des contenus que vous uploadez
              (spots, visuels) ; en les soumettant, vous accordez les droits nécessaires à
              leur diffusion sur les supports RTNC dans le cadre des campagnes réservées.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-gray-900">
              7. Limitation de responsabilité
            </h2>
            <p>
              Le service est fourni « en l&apos;état ». RTNC Ad Manager ne peut être tenu
              responsable des dommages indirects (perte de chiffre d&apos;affaires, de données,
              etc.) liés à l&apos;utilisation ou à l&apos;indisponibilité du service, dans la limite
              prévue par la loi.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-gray-900">
              8. Modifications et durée
            </h2>
            <p>
              Les CGU peuvent être modifiées à tout moment. Les utilisateurs seront informés
              des changements substantiels (par exemple par e-mail ou notification sur le
              site). La poursuite de l&apos;utilisation du service après modification vaut
              acceptation des nouvelles conditions. Vous pouvez résilier votre compte à tout
              moment ; RTNC se réserve le droit d&apos;interrompre le service selon les
              dispositions contractuelles.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-gray-900">
              9. Droit applicable et litiges
            </h2>
            <p>
              Les présentes CGU sont régies par le droit de la République Démocratique du
              Congo. Tout litige sera soumis aux tribunaux compétents du RDC.
            </p>
          </section>
        </div>

        <div className="mt-12 flex gap-6 border-t border-gray-200 pt-8">
          <Link
            href="/mentions-legales"
            className="text-sm font-medium transition hover:underline"
            style={{ color: ROYAL_BLUE }}
          >
            Mentions légales
          </Link>
          <Link
            href="/"
            className="text-sm font-medium text-gray-600 transition hover:text-gray-900"
          >
            Accueil
          </Link>
        </div>
      </main>
    </div>
  );
}
