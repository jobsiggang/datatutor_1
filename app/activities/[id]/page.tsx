import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import BiasActivity from '@/components/activities/BiasActivity';
import TypesActivity from '@/components/activities/TypesActivity';
import StatisticsActivity from '@/components/activities/StatisticsActivity';
import MissingDataActivity from '@/components/activities/MissingDataActivity';
import OutliersActivity from '@/components/activities/OutliersActivity';
import NormalizationActivity from '@/components/activities/NormalizationActivity';
import IntegrationActivity from '@/components/activities/IntegrationActivity';
import CorrelationActivity from '@/components/activities/CorrelationActivity';
import FeatureSelectionActivity from '@/components/activities/FeatureSelectionActivity';

const activityComponents: { [key: string]: any } = {
  bias: BiasActivity,
  types: TypesActivity,
  statistics: StatisticsActivity,
  'missing-data': MissingDataActivity,
  outliers: OutliersActivity,
  normalization: NormalizationActivity,
  integration: IntegrationActivity,
  correlation: CorrelationActivity,
  'feature-selection': FeatureSelectionActivity,
};

export default async function ActivityPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ActivityComponent = activityComponents[id];

  if (!ActivityComponent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">
            활동을 찾을 수 없습니다
          </h1>
          <Link href="/" className="text-blue-600 hover:text-blue-700">
            홈으로 돌아가기
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          홈으로 돌아가기
        </Link>
        <ActivityComponent />
      </div>
    </div>
  );
}
