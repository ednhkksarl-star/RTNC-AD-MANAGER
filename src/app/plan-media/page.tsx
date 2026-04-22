import MediaPlanner from "@/components/media-planner/MediaPlanner";

export default function PlanMediaPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold tracking-tight text-gray-900">Plan Média 30 jours</h1>
      <p className="-mt-4 mb-6 text-sm text-gray-600">Sélectionnez une chaîne pour afficher le plan média.</p>
      <MediaPlanner />
    </div>
  );
}
