import Link from 'next/link';
import { Database, TrendingUp, BarChart3, GitMerge, Ruler, Lightbulb, AlertCircle, AlertTriangle, Scale } from 'lucide-react';

export default function Home() {
  const activities = [
    {
      id: 'bias',
      title: '데이터 편향',
      description: '다양한 데이터셋에서 편향을 발견하고 이해하기',
      icon: Database,
      color: 'bg-blue-500',
    },
    {
      id: 'types',
      title: '데이터 종류와 유형',
      description: '정형/비정형, 범주형/수치형 데이터 분류하기',
      icon: BarChart3,
      color: 'bg-green-500',
    },
    {
      id: 'statistics',
      title: '데이터 통계량',
      description: '평균, 중앙값, 표준편차 등 통계량 이해하기',
      icon: TrendingUp,
      color: 'bg-purple-500',
    },
    {
      id: 'missing-data',
      title: '데이터 결측치',
      description: '결측치를 탐지하고 다양한 방법으로 처리하기',
      icon: AlertCircle,
      color: 'bg-yellow-500',
    },
    {
      id: 'outliers',
      title: '데이터 이상치',
      description: '이상치를 발견하고 처리 방법 학습하기',
      icon: AlertTriangle,
      color: 'bg-orange-500',
    },
    {
      id: 'normalization',
      title: '데이터 정규화',
      description: 'Min-Max, Z-Score 정규화 방법 비교하기',
      icon: Scale,
      color: 'bg-pink-500',
    },
    {
      id: 'integration',
      title: '데이터 통합',
      description: 'Inner, Left, Outer Join으로 데이터 병합하기',
      icon: GitMerge,
      color: 'bg-teal-500',
    },
    {
      id: 'correlation',
      title: '상관관계 분석',
      description: '데이터 속성 간 관계 파악하기',
      icon: TrendingUp,
      color: 'bg-indigo-500',
    },
    {
      id: 'feature-selection',
      title: '머신러닝 속성 선택',
      description: '문제 해결을 위한 중요 속성 찾기',
      icon: Lightbulb,
      color: 'bg-teal-500',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-12">
        <header className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-800 mb-4">
            데이터 탐험가 🔍
          </h1>
          <p className="text-xl text-gray-600">
            인터랙티브 활동으로 데이터 과학의 기초를 배워보세요
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {activities.map((activity) => {
            const Icon = activity.icon;
            return (
              <Link
                key={activity.id}
                href={`/activities/${activity.id}`}
                className="group"
              >
                <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 cursor-pointer">
                  <div className={`${activity.color} w-16 h-16 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">
                    {activity.title}
                  </h3>
                  <p className="text-gray-600">
                    {activity.description}
                  </p>
                  <div className="mt-4 text-blue-600 font-semibold group-hover:text-blue-700">
                    시작하기 →
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
