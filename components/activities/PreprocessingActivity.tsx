'use client';

import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface DataPoint {
  id: number;
  original: number;
  normalized: number;
  standardized: number;
}

export default function PreprocessingActivity() {
  const [activeTab, setActiveTab] = useState<'normalization' | 'integration'>('normalization');
  
  // 정규화 데이터
  const rawData = [10, 25, 35, 60, 85, 100];
  const normalizedData: DataPoint[] = rawData.map((val, idx) => {
    const min = Math.min(...rawData);
    const max = Math.max(...rawData);
    const normalized = (val - min) / (max - min);
    
    const mean = rawData.reduce((a, b) => a + b) / rawData.length;
    const stdDev = Math.sqrt(rawData.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / rawData.length);
    const standardized = (val - mean) / stdDev;

    return {
      id: idx + 1,
      original: val,
      normalized: parseFloat(normalized.toFixed(3)),
      standardized: parseFloat(standardized.toFixed(3)),
    };
  });

  // 데이터 통합 시나리오
  const [selectedDatasets, setSelectedDatasets] = useState<string[]>(['dataset1']);
  
  const datasets = {
    dataset1: [
      { month: '1월', sales: 120 },
      { month: '2월', sales: 150 },
      { month: '3월', sales: 180 },
    ],
    dataset2: [
      { month: '1월', users: 1200 },
      { month: '2월', users: 1500 },
      { month: '3월', users: 1800 },
    ],
    dataset3: [
      { month: '1월', reviews: 45 },
      { month: '2월', reviews: 52 },
      { month: '3월', reviews: 61 },
    ],
  };

  const integratedData = ['1월', '2월', '3월'].map((month) => {
    const result: any = { month };
    if (selectedDatasets.includes('dataset1')) {
      result.sales = datasets.dataset1.find(d => d.month === month)?.sales || 0;
    }
    if (selectedDatasets.includes('dataset2')) {
      result.users = datasets.dataset2.find(d => d.month === month)?.users || 0;
    }
    if (selectedDatasets.includes('dataset3')) {
      result.reviews = datasets.dataset3.find(d => d.month === month)?.reviews || 0;
    }
    return result;
  });

  const toggleDataset = (dataset: string) => {
    if (selectedDatasets.includes(dataset)) {
      setSelectedDatasets(selectedDatasets.filter(d => d !== dataset));
    } else {
      setSelectedDatasets([...selectedDatasets, dataset]);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">
          🕵️ 코난의 증거 데이터 표준화 작업
        </h1>
        <p className="text-gray-600 mb-6">
          서로 다른 경찰서에서 수집한 증거 데이터를 통일된 형식으로 표준화하고 통합해봅시다!
        </p>
        <div className="bg-pink-100 border-2 border-pink-300 rounded-lg p-4 mb-6">
          <p className="text-pink-900 font-medium">
            🔍 코난: "여러 곳에서 수집한 데이터는 단위나 기준이 달라. 정확한 비교를 위해 정규화가 필요해!"
          </p>
        </div>

        {/* 학습 목표 */}
        <div className="bg-pink-50 border-l-4 border-pink-500 p-4 mb-6">
          <h3 className="font-semibold text-pink-900 mb-2">📚 학습 목표</h3>
          <ul className="text-pink-800 space-y-1 text-sm">
            <li>• 데이터 정규화의 필요성과 방법을 이해한다</li>
            <li>• Min-Max 정규화와 Z-Score 표준화를 비교한다</li>
            <li>• 여러 데이터 소스를 통합하는 방법을 학습한다</li>
            <li>• 머신러닝을 위한 데이터 준비 과정을 경험한다</li>
          </ul>
        </div>

        {/* 탭 */}
        <div className="flex gap-3 mb-6">
          <button
            onClick={() => setActiveTab('normalization')}
            className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
              activeTab === 'normalization'
                ? 'bg-pink-600 text-white'
                : 'bg-gray-200 text-gray-700'
            }`}
          >
            데이터 정규화
          </button>
          <button
            onClick={() => setActiveTab('integration')}
            className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
              activeTab === 'integration'
                ? 'bg-teal-600 text-white'
                : 'bg-gray-200 text-gray-700'
            }`}
          >
            데이터 통합
          </button>
        </div>

        {/* 정규화 탭 */}
        {activeTab === 'normalization' && (
          <div>
            <div className="bg-pink-50 border-l-4 border-pink-500 p-4 mb-6">
              <h3 className="font-semibold text-pink-900 mb-2">
                정규화(Normalization)란?
              </h3>
              <p className="text-pink-800">
                서로 다른 범위의 데이터를 같은 스케일로 변환하는 과정입니다.
                머신러닝 모델의 학습 효율을 높이고, 속성 간 비교를 쉽게 만듭니다.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Min-Max 정규화 */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-3">Min-Max 정규화</h3>
                <p className="text-sm text-gray-600 mb-4">
                  공식: (값 - 최솟값) / (최댓값 - 최솟값)<br/>
                  결과: 0 ~ 1 범위로 변환
                </p>
                <div className="space-y-2">
                  {normalizedData.map((d) => (
                    <div key={d.id} className="bg-white rounded p-3 flex justify-between items-center">
                      <span className="font-medium">{d.original}</span>
                      <span className="text-gray-400">→</span>
                      <span className="font-bold text-pink-600">{d.normalized}</span>
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-pink-600 h-2 rounded-full"
                          style={{ width: `${d.normalized * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Z-Score 표준화 */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-3">Z-Score 표준화</h3>
                <p className="text-sm text-gray-600 mb-4">
                  공식: (값 - 평균) / 표준편차<br/>
                  결과: 평균 0, 표준편차 1인 분포
                </p>
                <div className="space-y-2">
                  {normalizedData.map((d) => (
                    <div key={d.id} className="bg-white rounded p-3 flex justify-between items-center">
                      <span className="font-medium">{d.original}</span>
                      <span className="text-gray-400">→</span>
                      <span className="font-bold text-purple-600">{d.standardized}</span>
                      <div className="flex items-center gap-1">
                        {d.standardized > 0 ? (
                          <span className="text-xs text-green-600">평균↑</span>
                        ) : (
                          <span className="text-xs text-red-600">평균↓</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 비교 차트 */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4">정규화 비교</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={normalizedData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="id" label={{ value: '데이터 ID', position: 'insideBottom', offset: -5 }} />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="original" stroke="#94a3b8" strokeWidth={2} name="원본" />
                  <Line type="monotone" dataKey="normalized" stroke="#ec4899" strokeWidth={2} name="Min-Max" />
                  <Line type="monotone" dataKey="standardized" stroke="#8b5cf6" strokeWidth={2} name="Z-Score" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-6 bg-pink-50 rounded-lg p-4">
              <h4 className="font-semibold text-pink-900 mb-2">💡 언제 사용할까?</h4>
              <ul className="text-pink-800 space-y-1 text-sm">
                <li>• <strong>Min-Max:</strong> 데이터의 범위를 정확히 알고 이상치가 적을 때</li>
                <li>• <strong>Z-Score:</strong> 데이터가 정규분포를 따르고 이상치 영향을 줄이고 싶을 때</li>
                <li>• 신경망, KNN 등 거리 기반 알고리즘에서 필수적!</li>
              </ul>
            </div>
          </div>
        )}

        {/* 통합 탭 */}
        {activeTab === 'integration' && (
          <div>
            <div className="bg-teal-50 border-l-4 border-teal-500 p-4 mb-6">
              <h3 className="font-semibold text-teal-900 mb-2">
                데이터 통합(Integration)이란?
              </h3>
              <p className="text-teal-800">
                여러 소스의 데이터를 결합하여 하나의 통합된 데이터셋을 만드는 과정입니다.
                더 풍부한 분석과 인사이트를 얻을 수 있습니다.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
              <div className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                selectedDatasets.includes('dataset1')
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-300 bg-white'
              }`} onClick={() => toggleDataset('dataset1')}>
                <h4 className="font-semibold mb-2">데이터셋 1: 판매량</h4>
                <div className="text-sm space-y-1">
                  {datasets.dataset1.map(d => (
                    <div key={d.month} className="flex justify-between">
                      <span>{d.month}</span>
                      <span className="font-medium">{d.sales}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                selectedDatasets.includes('dataset2')
                  ? 'border-green-500 bg-green-50'
                  : 'border-gray-300 bg-white'
              }`} onClick={() => toggleDataset('dataset2')}>
                <h4 className="font-semibold mb-2">데이터셋 2: 사용자 수</h4>
                <div className="text-sm space-y-1">
                  {datasets.dataset2.map(d => (
                    <div key={d.month} className="flex justify-between">
                      <span>{d.month}</span>
                      <span className="font-medium">{d.users}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                selectedDatasets.includes('dataset3')
                  ? 'border-purple-500 bg-purple-50'
                  : 'border-gray-300 bg-white'
              }`} onClick={() => toggleDataset('dataset3')}>
                <h4 className="font-semibold mb-2">데이터셋 3: 리뷰 수</h4>
                <div className="text-sm space-y-1">
                  {datasets.dataset3.map(d => (
                    <div key={d.month} className="flex justify-between">
                      <span>{d.month}</span>
                      <span className="font-medium">{d.reviews}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-yellow-100 border-l-4 border-yellow-500 p-4 mb-6">
              <p className="text-yellow-900">
                💡 <strong>클릭하여 통합할 데이터셋을 선택하세요!</strong><br/>
                선택된 데이터: {selectedDatasets.length}개
              </p>
            </div>

            {/* 통합된 데이터 */}
            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <h3 className="text-lg font-semibold mb-4">통합된 데이터</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-teal-600 text-white">
                    <tr>
                      <th className="px-4 py-2 text-left">월</th>
                      {selectedDatasets.includes('dataset1') && <th className="px-4 py-2 text-right">판매량</th>}
                      {selectedDatasets.includes('dataset2') && <th className="px-4 py-2 text-right">사용자 수</th>}
                      {selectedDatasets.includes('dataset3') && <th className="px-4 py-2 text-right">리뷰 수</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {integratedData.map((row, idx) => (
                      <tr key={idx} className="border-b bg-white">
                        <td className="px-4 py-2 font-medium">{row.month}</td>
                        {selectedDatasets.includes('dataset1') && <td className="px-4 py-2 text-right">{row.sales}</td>}
                        {selectedDatasets.includes('dataset2') && <td className="px-4 py-2 text-right">{row.users}</td>}
                        {selectedDatasets.includes('dataset3') && <td className="px-4 py-2 text-right">{row.reviews}</td>}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 통합 차트 */}
            {selectedDatasets.length > 0 && (
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">통합 데이터 시각화</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={integratedData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    {selectedDatasets.includes('dataset1') && <Line type="monotone" dataKey="sales" stroke="#3b82f6" strokeWidth={2} name="판매량" />}
                    {selectedDatasets.includes('dataset2') && <Line type="monotone" dataKey="users" stroke="#10b981" strokeWidth={2} name="사용자 수" />}
                    {selectedDatasets.includes('dataset3') && <Line type="monotone" dataKey="reviews" stroke="#8b5cf6" strokeWidth={2} name="리뷰 수" />}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            <div className="mt-6 bg-teal-50 rounded-lg p-4">
              <h4 className="font-semibold text-teal-900 mb-2">💡 데이터 통합의 이점</h4>
              <ul className="text-teal-800 space-y-1 text-sm">
                <li>• 여러 관점에서 데이터를 분석할 수 있음</li>
                <li>• 숨겨진 패턴과 상관관계 발견 가능</li>
                <li>• 더 정확한 예측과 의사결정 가능</li>
                <li>• 예: 판매량과 사용자 수의 관계 분석</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
