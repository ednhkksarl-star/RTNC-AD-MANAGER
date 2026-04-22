"use client";

import Link from "next/link";

const ROYAL_BLUE = "#1e3a8a";

export default function MentionsLegalesPage() {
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
          Mentions légales
        </h1>
        <p className="mb-8 text-sm text-gray-500">
          Dernière mise à jour : février 2026
        </p>

        <div className="space-y-10 text-gray-700">
          <section>
            <h2 className="mb-3 text-xl font-semibold text-gray-900">
              1. Éditeur du site
            </h2>
            <p>
              Le site <strong>RTNC Ad Manager</strong> est édité par la Radiodiffusion-Télévision
              Nationale Congolaise (RTNC) ou l&apos;entité en charge de la régie publicitaire RTNC.
            </p>
            <p className="mt-2">
              Pour toute question relative aux mentions légales : contact via la page Support
              ou les coordonnées indiquées sur le site.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-gray-900">
              2. Hébergement
            </h2>
            <p>
              L&apos;hébergement du site et des données est assuré par des prestataires techniques
              conformes aux réglementations en vigueur. Les informations d&apos;hébergement peuvent
              être communiquées sur demande aux autorités compétentes.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-gray-900">
              3. Propriété intellectuelle
            </h2>
            <p>
              L&apos;ensemble du contenu du site (textes, visuels, logos, structure, logiciels)
              est protégé par le droit d&apos;auteur et le droit des marques. Toute reproduction,
              représentation ou exploitation non autorisée peut constituer une contrefaçon et
              engager la responsabilité de son auteur.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-gray-900">
              4. Données personnelles
            </h2>
            <p>
              Les données collectées via le formulaire d&apos;inscription et l&apos;utilisation du
              service sont traitées dans le cadre de la fourniture du service RTNC Ad Manager.
              Vous disposez d&apos;un droit d&apos;accès, de rectification et, le cas échéant, de
              suppression de vos données. Pour exercer ces droits ou pour toute question,
              contactez-nous via la page Support.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-gray-900">
              5. Cookies
            </h2>
            <p>
              Le site peut utiliser des cookies ou technologies similaires pour le bon
              fonctionnement de la plateforme (session, préférences). En poursuivant votre
              navigation, vous acceptez l&apos;utilisation de ces cookies dans les conditions
              décrites dans la présente politique.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-gray-900">
              6. Limitation de responsabilité
            </h2>
            <p>
              L&apos;éditeur s&apos;efforce d&apos;assurer l&apos;exactitude des informations publiées.
              Toutefois, il ne peut être tenu responsable des erreurs, omissions ou des dommages
              résultant de l&apos;utilisation des informations ou du service. Les liens vers des
              sites tiers n&apos;engagent pas la responsabilité de l&apos;éditeur.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-gray-900">
              7. Droit applicable
            </h2>
            <p>
              Les présentes mentions légales sont régies par le droit applicable en République
              Démocratique du Congo. En cas de litige, les tribunaux compétents du RDC seront
              seuls compétents.
            </p>
          </section>
        </div>

        <div className="mt-12 flex gap-6 border-t border-gray-200 pt-8">
          <Link
            href="/cgu"
            className="text-sm font-medium transition hover:underline"
            style={{ color: ROYAL_BLUE }}
          >
            Conditions générales d&apos;utilisation (CGU)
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
