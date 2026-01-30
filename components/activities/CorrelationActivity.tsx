'use client';

import { useState, useMemo } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// 데이터셋 타입 정의
type DatasetType = 'study' | 'exercise' | 'sales';

// 1. 공부시간과 성적 데이터
const studyData = [
  { 이름: '민준', 공부시간: 120, 수학점수: 85, 과학점수: 82 },
  { 이름: '서연', 공부시간: 180, 수학점수: 92, 과학점수: 95 },
  { 이름: '지훈', 공부시간: 60, 수학점수: 65, 과학점수: 68 },
  { 이름: '유진', 공부시간: 150, 수학점수: 88, 과학점수: 91 },
  { 이름: '현우', 공부시간: 200, 수학점수: 95, 과학점수: 93 },
  { 이름: '지아', 공부시간: 90, 수학점수: 72, 과학점수: 70 },
  { 이름: '준서', 공부시간: 165, 수학점수: 90, 과학점수: 88 },
  { 이름: '서윤', 공부시간: 135, 수학점수: 83, 과학점수: 85 },
];

// 2. 운동과 건강 데이터
const exerciseData = [
  { 이름: '철수', 운동시간: 30, 체중: 75, 심박수: 78 },
  { 이름: '영희', 운동시간: 60, 체중: 62, 심박수: 65 },
  { 이름: '민수', 운동시간: 45, 체중: 68, 심박수: 70 },
  { 이름: '지영', 운동시간: 90, 체중: 58, 심박수: 60 },
  { 이름: '동욱', 운동시간: 20, 체중: 80, 심박수: 82 },
  { 이름: '수진', 운동시간: 75, 체중: 60, 심박수: 63 },
  { 이름: '현준', 운동시간: 50, 체중: 70, 심박수: 68 },
  { 이름: '예린', 운동시간: 40, 체중: 65, 심박수: 72 },
];

// 3. 광고비와 매출 데이터
const salesData = [
  { 월: '1월', 광고비: 200, 매출액: 1500, 고객수: 120 },
  { 월: '2월', 광고비: 350, 매출액: 2200, 고객수: 180 },
  { 월: '3월', 광고비: 150, 매출액: 1300, 고객수: 100 },
  { 월: '4월', 광고비: 400, 매출액: 2500, 고객수: 200 },
  { 월: '5월', 광고비: 300, 매출액: 2000, 고객수: 160 },
  { 월: '6월', 광고비: 250, 매출액: 1800, 고객수: 140 },
  { 월: '7월', 광고비: 450, 매출액: 2700, 고객수: 220 },
  { 월: '8월', 광고비: 320, 매출액: 2100, 고객수: 170 },
];

type AttributeKey = string;

interface DatasetConfig {
  name: string;
  description: string;
  data: any[];
  attributes: { key: string; name: string; unit: string }[];
  nameKey: string;
}

const datasets: Record<DatasetType, DatasetConfig> = {
  study: {
    name: '📚 공부시간과 성적',
    description: '학생들의 주간 공부시간과 시험 점수 관계',
    data: studyData,
    attributes: [
      { key: '공부시간', name: '주간 공부시간', unit: '분' },
      { key: '수학점수', name: '수학 점수', unit: '점' },
      { key: '과학점수', name: '과학 점수', unit: '점' },
    ],
    nameKey: '이름'
  },
  exercise: {
    name: '🏃 운동과 건강',
    description: '주간 운동시간과 건강 지표의 관계',
    data: exerciseData,
    attributes: [
      { key: '운동시간', name: '주간 운동시간', unit: '분' },
      { key: '체중', name: '체중', unit: 'kg' },
      { key: '심박수', name: '안정시 심박수', unit: 'bpm' },
    ],
    nameKey: '이름'
  },
  sales: {
    name: '💰 광고비와 매출',
    description: '광고비 투자와 매출액의 관계',
    data: salesData,
    attributes: [
      { key: '광고비', name: '월 광고비', unit: '만원' },
      { key: '매출액', name: '월 매출액', unit: '만원' },
      { key: '고객수', name: '신규 고객수', unit: '명' },
    ],
    nameKey: '월'
  }
};

// 상관계수 계산 함수
function calculateCorrelation(data: number[][], xIdx: number, yIdx: number): number {
  const n = data.length;
  const xValues = data.map(row => row[xIdx]);
  const yValues = data.map(row => row[yIdx]);
  
  const xMean = xValues.reduce((a, b) => a + b, 0) / n;
  const yMean = yValues.reduce((a, b) => a + b, 0) / n;
  
  let numerator = 0;
  let xDenominator = 0;
  let yDenominator = 0;
  
  for (let i = 0; i < n; i++) {
    const xDiff = xValues[i] - xMean;
    const yDiff = yValues[i] - yMean;
    numerator += xDiff * yDiff;
    xDenominator += xDiff * xDiff;
    yDenominator += yDiff * yDiff;
  }
  
  return numerator / Math.sqrt(xDenominator * yDenominator);
}

export default function CorrelationActivity() {
  const [selectedDataset, setSelectedDataset] = useState<DatasetType>('study');
  const [xAttribute, setXAttribute] = useState<string>('공부시간');
  const [yAttribute, setYAttribute] = useState<string>('수학점수');

  const currentDataset = datasets[selectedDataset];

  // 데이터셋 변경 시 속성 초기화
  useMemo(() => {
    setXAttribute(currentDataset.attributes[0].key);
    setYAttribute(currentDataset.attributes[1].key);
  }, [selectedDataset]);

  // 선택된 속성의 데이터 추출
  const scatterData = useMemo(() => {
    return currentDataset.data.map((item: any) => ({
      name: item[currentDataset.nameKey],
      x: item[xAttribute],
      y: item[yAttribute],
    }));
  }, [currentDataset, xAttribute, yAttribute]);

  // 상관계수 계산
  const correlation = useMemo(() => {
    const dataMatrix = currentDataset.data.map((item: any) => 
      currentDataset.attributes.map(attr => item[attr.key])
    );
    const xIdx = currentDataset.attributes.findIndex(a => a.key === xAttribute);
    const yIdx = currentDataset.attributes.findIndex(a => a.key === yAttribute);
    return calculateCorrelation(dataMatrix, xIdx, yIdx);
  }, [currentDataset, xAttribute, yAttribute]);

  const getCorrelationColor = (corr: number) => {
    const abs = Math.abs(corr);
    if (abs > 0.7) return corr > 0 ? 'text-green-600' : 'text-red-600';
    if (abs > 0.3) return 'text-yellow-600';
    return 'text-gray-600';
  };

  const getCorrelationStrength = (corr: number) => {
    const abs = Math.abs(corr);
    if (abs > 0.7) return '강한';
    if (abs > 0.3) return '보통';
    return '약한';
  };

  const getCorrelationInterpretation = (corr: number) => {
    const abs = Math.abs(corr);
    const xName = currentDataset.attributes.find(a => a.key === xAttribute)?.name || xAttribute;
    const yName = currentDataset.attributes.find(a => a.key === yAttribute)?.name || yAttribute;
    
    if (abs > 0.7) {
      return corr > 0 
        ? `${xName}(이)가 증가하면 ${yName}(도)도 크게 증가하는 경향이 있습니다.`
        : `${xName}(이)가 증가하면 ${yName}(는)은 크게 감소하는 경향이 있습니다.`;
    }
    if (abs > 0.3) {
      return corr > 0
        ? `${xName}(이)가 증가하면 ${yName}(도)도 어느 정도 증가하는 경향이 있습니다.`
        : `${xName}(이)가 증가하면 ${yName}(는)은 어느 정도 감소하는 경향이 있습니다.`;
    }
    return `${xName}와(과) ${yName} 사이에는 뚜렷한 관계가 보이지 않습니다.`;
  };

  const xAttrInfo = currentDataset.attributes.find(a => a.key === xAttribute)!;
  const yAttrInfo = currentDataset.attributes.find(a => a.key === yAttribute)!;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">
          🕵️ 코난의 데이터 상관관계 분석
        </h1>
        <p className="text-gray-600 mb-6">
          실생활 데이터를 분석해서 변수 간의 숨겨진 관계를 밝혀봅시다!
        </p>
        <div className="bg-indigo-100 border-2 border-indigo-300 rounded-lg p-4 mb-6">
          <p className="text-indigo-900 font-medium">
            🔍 코난: "데이터를 선택하고 두 변수의 상관관계를 분석해보세요. 어떤 패턴이 보이나요?"
          </p>
        </div>

        {/* 학습 목표 */}
        <div className="bg-indigo-50 border-l-4 border-indigo-500 p-4 mb-6">
          <h3 className="font-semibold text-indigo-900 mb-2">📚 학습 목표</h3>
          <ul className="text-indigo-800 space-y-1 text-sm">
            <li>• 상관관계의 개념과 종류(양/음/무)를 이해한다</li>
            <li>• 상관계수를 계산하고 해석한다</li>
            <li>• 산점도를 통해 변수 간 관계를 시각화한다</li>
            <li>• 실제 데이터에서 의미 있는 패턴을 발견한다</li>
          </ul>
        </div>

        {/* 데이터셋 선택 */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3">📁 데이터셋 선택</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.entries(datasets).map(([key, dataset]) => (
              <button
                key={key}
                onClick={() => setSelectedDataset(key as DatasetType)}
                className={`p-4 rounded-lg text-left transition-all ${
                  selectedDataset === key
                    ? 'bg-indigo-600 text-white shadow-lg scale-105'
                    : 'bg-gray-100 text-gray-700 hover:bg-indigo-100'
                }`}
              >
                <div className="font-semibold mb-1">{dataset.name}</div>
                <div className="text-sm opacity-90">{dataset.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* 원본 데이터 테이블 */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3">📊 {currentDataset.name} - 원본 데이터</h3>
          <div className="overflow-x-auto bg-gray-50 rounded-lg p-4">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-gray-300">
                  <th className="px-4 py-2 text-left">{currentDataset.nameKey}</th>
                  {currentDataset.attributes.map(attr => (
                    <th key={attr.key} className="px-4 py-2 text-right">
                      {attr.name}<br/>
                      <span className="text-xs text-gray-500">({attr.unit})</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {currentDataset.data.map((item: any, idx: number) => (
                  <tr key={idx} className="border-b border-gray-200 hover:bg-blue-50">
                    <td className="px-4 py-2 font-medium">{item[currentDataset.nameKey]}</td>
                    {currentDataset.attributes.map(attr => (
                      <td key={attr.key} className="px-4 py-2 text-right">{item[attr.key]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 속성 선택 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-blue-50 rounded-lg p-4">
            <h3 className="font-semibold mb-3 text-blue-900">X축 속성 선택</h3>
            <div className="space-y-2">
              {currentDataset.attributes.map(attr => (
                <button
                  key={attr.key}
                  onClick={() => setXAttribute(attr.key)}
                  className={`w-full px-4 py-2 rounded-lg text-left transition-all ${
                    xAttribute === attr.key
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-white text-gray-700 hover:bg-blue-100'
                  }`}
                >
                  {attr.name} ({attr.unit})
                </button>
              ))}
            </div>
          </div>

          <div className="bg-green-50 rounded-lg p-4">
            <h3 className="font-semibold mb-3 text-green-900">Y축 속성 선택</h3>
            <div className="space-y-2">
              {currentDataset.attributes.map(attr => (
                <button
                  key={attr.key}
                  onClick={() => setYAttribute(attr.key)}
                  className={`w-full px-4 py-2 rounded-lg text-left transition-all ${
                    yAttribute === attr.key
                      ? 'bg-green-600 text-white shadow-md'
                      : 'bg-white text-gray-700 hover:bg-green-100'
                  }`}
                >
                  {attr.name} ({attr.unit})
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 선택된 데이터 */}
        <div className="mb-6 bg-purple-50 rounded-lg p-4">
          <h3 className="font-semibold mb-3 text-purple-900">선택된 데이터</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm bg-white rounded shadow">
              <thead>
                <tr className="bg-purple-100">
                  <th className="px-4 py-2 text-left">학생</th>
                  <th className="px-4 py-2 text-right bg-blue-200">
                    {xAttrInfo.name} ({xAttrInfo.unit})
                  </th>
                  <th className="px-4 py-2 text-right bg-green-200">
                    {yAttrInfo.name} ({yAttrInfo.unit})
                  </th>
                </tr>
              </thead>
              <tbody>
                {scatterData.map((data, idx) => (
                  <tr key={idx} className="border-b border-gray-200">
                    <td className="px-4 py-2">{data.name}</td>
                    <td className="px-4 py-2 text-right font-mono bg-blue-50">{data.x}</td>
                    <td className="px-4 py-2 text-right font-mono bg-green-50">{data.y}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 산점도와 분석 결과 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* 산점도 */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">산점도 (Scatter Plot)</h3>
            <ResponsiveContainer width="100%" height={350}>
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="x" 
                  name={xAttrInfo.name}
                  label={{ value: `${xAttrInfo.name} (${xAttrInfo.unit})`, position: 'insideBottom', offset: -10 }}
                />
                <YAxis 
                  dataKey="y" 
                  name={yAttrInfo.name}
                  label={{ value: `${yAttrInfo.name} (${yAttrInfo.unit})`, angle: -90, position: 'insideLeft' }}
                />
                <Tooltip 
                  cursor={{ strokeDasharray: '3 3' }}
                  content={({ payload }) => {
                    if (payload && payload[0]) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white p-3 border-2 border-indigo-300 rounded shadow-lg">
                          <p className="font-semibold text-indigo-900">{data.name}</p>
                          <p className="text-sm text-blue-700">{xAttrInfo.name}: {data.x} {xAttrInfo.unit}</p>
                          <p className="text-sm text-green-700">{yAttrInfo.name}: {data.y} {yAttrInfo.unit}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Scatter data={scatterData} fill="#6366f1" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>

          {/* 분석 결과 */}
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">📈 분석 결과</h3>
            <div className="space-y-4">
              <div className="bg-white rounded-lg p-4 shadow">
                <p className="text-sm text-gray-600 mb-1">상관계수 (r)</p>
                <p className={`text-5xl font-bold ${getCorrelationColor(correlation)}`}>
                  {correlation.toFixed(3)}
                </p>
              </div>
              <div className="bg-white rounded-lg p-4 shadow">
                <p className="text-sm text-gray-600 mb-1">강도</p>
                <p className="text-2xl font-semibold text-gray-800">
                  {getCorrelationStrength(correlation)} 
                  {correlation > 0.3 ? ' 양의 ' : correlation < -0.3 ? ' 음의 ' : ' '}
                  상관관계
                </p>
              </div>
              <div className="bg-white rounded-lg p-4 shadow">
                <p className="text-sm text-gray-600 mb-2">해석</p>
                <p className="text-gray-800">
                  {getCorrelationInterpretation(correlation)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 상관계수 해석 가이드 */}
        <div className="bg-purple-50 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4 text-purple-900">
            📊 상관계수 해석 가이드
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-center text-sm">
            <div className="bg-red-100 rounded p-3">
              <p className="font-bold text-red-800">-1.0 ~ -0.7</p>
              <p className="text-red-700">강한 음의 상관</p>
            </div>
            <div className="bg-orange-100 rounded p-3">
              <p className="font-bold text-orange-800">-0.7 ~ -0.3</p>
              <p className="text-orange-700">보통 음의 상관</p>
            </div>
            <div className="bg-gray-100 rounded p-3">
              <p className="font-bold text-gray-800">-0.3 ~ 0.3</p>
              <p className="text-gray-700">약한 상관</p>
            </div>
            <div className="bg-yellow-100 rounded p-3">
              <p className="font-bold text-yellow-800">0.3 ~ 0.7</p>
              <p className="text-yellow-700">보통 양의 상관</p>
            </div>
            <div className="bg-green-100 rounded p-3">
              <p className="font-bold text-green-800">0.7 ~ 1.0</p>
              <p className="text-green-700">강한 양의 상관</p>
            </div>
          </div>
        </div>

        {/* 상관계수 공식 */}
        <div className="bg-blue-50 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold mb-3 text-blue-900">📐 상관계수 계산 공식</h3>
          <div className="bg-white rounded p-4">
            <p className="text-center text-lg mb-2">
              r = <span className="text-xl">Σ(x - x̄)(y - ȳ)</span> / 
              <span className="text-xl">√[Σ(x - x̄)² × Σ(y - ȳ)²]</span>
            </p>
            <p className="text-sm text-gray-600 text-center mt-3">
              x̄: X의 평균, ȳ: Y의 평균
            </p>
          </div>
        </div>

        {/* 주의사항 */}
        <div className="bg-yellow-50 rounded-lg p-4">
          <h4 className="font-semibold text-yellow-900 mb-2">⚠️ 주의사항</h4>
          <p className="text-yellow-800 mb-2">
            <strong>상관관계 ≠ 인과관계!</strong>
          </p>
          <p className="text-yellow-700 text-sm">
            두 변수가 함께 변한다고 해서 하나가 다른 하나의 원인이라는 의미는 아닙니다.
            예: 독서시간과 수학점수가 상관관계가 있다고 해서 독서가 수학을 잘하게 만드는 것은 아닙니다. 
            '학습에 대한 전반적인 관심'이라는 숨겨진 변수가 영향을 줄 수 있습니다.
          </p>
        </div>
      </div>
    </div>
  );
}