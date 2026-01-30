'use client';

import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function BiasActivity() {
  const [selectedDataset, setSelectedDataset] = useState<string>('witness');
  const [showExplanation, setShowExplanation] = useState(false);

  const datasets = {
    witness: {
      name: '🔍 사건 1: 편향된 목격자 진술',
      data: [
        { category: '남성 용의자', hired: 85, applied: 100 },
        { category: '여성 용의자', hired: 35, applied: 100 },
      ],
      bias: '⚠️ 성별 편향 발견! 목격자들이 남성을 범인으로 지목하는 경향이 있습니다. 실제 범행 여부와 무관하게 선입견이 작용했을 가능성이 높습니다.',
      question: '코난: "이상해... 왜 남성 용의자가 압도적으로 많이 지목될까?"',
      caseInfo: '🏢 미란 빌딩 절도 사건 - 100명의 목격자 진술 분석',
    },
    age: {
      name: '🔍 사건 2: 연령대별 용의자 선정',
      data: [
        { category: '10대', hired: 15, applied: 100 },
        { category: '20-30대', hired: 75, applied: 100 },
        { category: '40-50대', hired: 45, applied: 100 },
        { category: '60대 이상', hired: 10, applied: 100 },
      ],
      bias: '⚠️ 연령 편향 발견! 젊은 연령대를 범인으로 지목하는 편향이 존재합니다. 하지만 코난은 알고 있죠 - "범인에게 나이는 관계없다!"',
      question: '코난: "범인을 연령으로 판단하는 건 위험해!"',
      caseInfo: '💎 베이커가 보석점 강도 사건 - 경찰의 초기 용의자 선정 데이터',
    },
    location: {
      name: '🔍 사건 3: 지역별 범죄 AI 예측',
      data: [
        { category: '강남구', hired: 95, applied: 100 },
        { category: '강북구', hired: 65, applied: 100 },
      ],
      bias: '⚠️ 지역 편향 발견! AI가 학습한 데이터가 불균형해서 특정 지역을 더 위험하다고 판단합니다. 하지만 실제 범죄율과는 다를 수 있어요.',
      question: '코난: "AI도 편견을 가질 수 있어. 데이터가 공정하지 않으면 말이야!"',
      caseInfo: '🤖 경찰청 AI 범죄 예측 시스템 분석 결과',
    },
  };

  const currentDataset = datasets[selectedDataset as keyof typeof datasets];

  return (
    <div className="max-w-5xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">
          🕵️ 명탐정 코난과 함께하는 데이터 편향 수사
        </h1>
        <p className="text-gray-600 mb-6">
          "진실은 언제나 하나!" 코난처럼 데이터 속 숨겨진 편향을 찾아내고, 공정한 데이터 수사의 중요성을 배워봅시다.
        </p>
        <div className="bg-blue-100 border-2 border-blue-300 rounded-lg p-4 mb-6">
          <p className="text-blue-900 font-medium">
            🎯 코난의 미션: "이번 사건들의 데이터에는 편향이 숨어있어. 진실을 찾기 위해 편견 없이 데이터를 분석해야 해!"
          </p>
        </div>

        {/* 학습 목표 */}
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
          <h3 className="font-semibold text-blue-900 mb-2">📚 학습 목표</h3>
          <ul className="text-blue-800 space-y-1 text-sm">
            <li>• 데이터 편향의 개념과 발생 원인을 이해한다</li>
            <li>• 실제 데이터에서 편향을 탐지하고 분석할 수 있다</li>
            <li>• 편향이 AI와 의사결정에 미치는 영향을 파악한다</li>
            <li>• 공정한 데이터 수집과 분석의 중요성을 인식한다</li>
          </ul>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            📁 수사 파일 선택
          </label>
          <div className="flex gap-3 flex-wrap">
            {Object.entries(datasets).map(([key, dataset]) => (
              <button
                key={key}
                onClick={() => {
                  setSelectedDataset(key);
                  setShowExplanation(false);
                }}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  selectedDataset === key
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {dataset.name}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-yellow-50 border-2 border-yellow-400 rounded-lg p-4 mb-6">
          <p className="font-semibold text-yellow-900 mb-1">📋 {currentDataset.caseInfo}</p>
          <p className="font-medium text-blue-900 mt-2">{currentDataset.question}</p>
        </div>

        <div className="bg-gray-50 rounded-lg p-6 mb-6 border-2 border-gray-300">
          <h3 className="text-lg font-semibold mb-4">🔬 증거 데이터 분석</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={currentDataset.data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="applied" fill="#94a3b8" name="전체 케이스" />
              <Bar dataKey="hired" fill="#ef4444" name="용의자로 지목된 횟수" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <button
          onClick={() => setShowExplanation(!showExplanation)}
          className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors mb-4 shadow-lg"
        >
          {showExplanation ? '🔒 수사 보고서 닫기' : '🔍 코난의 수사 결과 보기'}
        </button>

        {showExplanation && (
          <div className="bg-red-50 border-l-4 border-red-500 p-5 shadow-md">
            <h4 className="font-bold text-red-900 mb-3 text-lg">🎯 코난의 수사 결과</h4>
            <p className="text-red-800 mb-4 leading-relaxed">{currentDataset.bias}</p>
            <div className="mt-4 bg-white rounded-lg p-4">
              <h5 className="font-semibold text-red-900 mb-3 flex items-center">
                <span className="mr-2">💡</span>
                코난의 조언: 편향 없는 수사 방법
              </h5>
              <ul className="list-none text-red-800 space-y-2">
                <li>✓ 모든 연령, 성별, 지역의 데이터를 공정하게 수집하기</li>
                <li>✓ 선입견 없이 객관적인 증거만으로 판단하기</li>
                <li>✓ AI나 알고리즘도 편향될 수 있다는 것을 인식하기</li>
                <li>✓ 다양한 관점에서 사건을 분석하고 재검토하기</li>
              </ul>
            </div>
            <div className="mt-4 bg-blue-100 border border-blue-300 rounded-lg p-3">
              <p className="text-blue-900 font-medium italic">
                "진실은 언제나 하나! 데이터 편향에 속지 말고 객관적으로 분석하는 것이 진짜 탐정의 자세야!" - 코난
              </p>
            </div>
          </div>
        )}

        <div className="mt-6 bg-indigo-50 rounded-lg p-5 border-2 border-indigo-300">
          <h4 className="font-semibold text-indigo-900 mb-3">🤔 코난과 함께 생각해보기</h4>
          <ul className="text-indigo-800 space-y-2">
            <li>• 실제 범죄 수사에서 편향된 데이터가 무고한 사람을 의심하게 만들 수 있을까?</li>
            <li>• AI 범죄 예측 시스템이 편향된 데이터로 학습하면 어떤 문제가 생길까?</li>
            <li>• 공정한 수사를 위해 우리가 데이터를 다룰 때 주의할 점은까?</li>
            <li>• 공정한 데이터를 만들기 위해 무엇을 할 수 있을까?</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
