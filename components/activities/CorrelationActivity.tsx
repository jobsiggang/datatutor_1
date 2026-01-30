'use client';

import { useState, useMemo } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// 실제 학생 데이터
const studentData = [
  { 학생: '민준', 수학: 85, 과학: 82, 영어: 88, 독서시간: 120, 운동시간: 60, 수면시간: 7.5 },
  { 학생: '서연', 수학: 92, 과학: 95, 영어: 89, 독서시간: 150, 운동시간: 45, 수면시간: 8.0 },
  { 학생: '지훈', 수학: 78, 과학: 75, 영어: 82, 독서시간: 80, 운동시간: 90, 수면시간: 7.0 },
  { 학생: '유진', 수학: 88, 과학: 91, 영어: 85, 독서시간: 140, 운동시간: 50, 수면시간: 8.5 },
  { 학생: '현우', 수학: 95, 과학: 93, 영어: 92, 독서시간: 160, 운동시간: 40, 수면시간: 8.0 },
  { 학생: '지아', 수학: 72, 과학: 70, 영어: 75, 독서시간: 70, 운동시간: 100, 수면시간: 6.5 },
  { 학생: '준서', 수학: 90, 과학: 88, 영어: 91, 독서시간: 145, 운동시간: 55, 수면시간: 7.5 },
  { 학생: '서윤', 수학: 83, 과학: 85, 영어: 80, 독서시간: 110, 운동시간: 70, 수면시간: 7.0 },
  { 학생: '도윤', 수학: 87, 과학: 84, 영어: 88, 독서시간: 130, 운동시간: 65, 수면시간: 7.5 },
  { 학생: '하은', 수학: 91, 과학: 90, 영어: 87, 독서시간: 155, 운동시간: 48, 수면시간: 8.0 },
];

type AttributeKey = '수학' | '과학' | '영어' | '독서시간' | '운동시간' | '수면시간';

const attributes: { key: AttributeKey; name: string; unit: string }[] = [
  { key: '수학', name: '수학 점수', unit: '점' },
  { key: '과학', name: '과학 점수', unit: '점' },
  { key: '영어', name: '영어 점수', unit: '점' },
  { key: '독서시간', name: '주간 독서시간', unit: '분' },
  { key: '운동시간', name: '주간 운동시간', unit: '분' },
  { key: '수면시간', name: '평균 수면시간', unit: '시간' },
];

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
  const [xAttribute, setXAttribute] = useState<AttributeKey>('독서시간');
  const [yAttribute, setYAttribute] = useState<AttributeKey>('수학');

  // 선택된 속성의 데이터 추출
  const scatterData = useMemo(() => {
    return studentData.map(student => ({
      name: student.학생,
      x: student[xAttribute],
      y: student[yAttribute],
    }));
  }, [xAttribute, yAttribute]);

  // 상관계수 계산
  const correlation = useMemo(() => {
    const dataMatrix = studentData.map(s => [
      s.수학, s.과학, s.영어, s.독서시간, s.운동시간, s.수면시간
    ]);
    const xIdx = attributes.findIndex(a => a.key === xAttribute);
    const yIdx = attributes.findIndex(a => a.key === yAttribute);
    return calculateCorrelation(dataMatrix, xIdx, yIdx);
  }, [xAttribute, yAttribute]);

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
    if (abs > 0.7) {
      return corr > 0 
        ? `${xAttribute}(이)가 증가하면 ${yAttribute}(도)도 크게 증가하는 경향이 있습니다.`
        : `${xAttribute}(이)가 증가하면 ${yAttribute}(는)은 크게 감소하는 경향이 있습니다.`;
    }
    if (abs > 0.3) {
      return corr > 0
        ? `${xAttribute}(이)가 증가하면 ${yAttribute}(도)도 어느 정도 증가하는 경향이 있습니다.`
        : `${xAttribute}(이)가 증가하면 ${yAttribute}(는)은 어느 정도 감소하는 경향이 있습니다.`;
    }
    return `${xAttribute}와(과) ${yAttribute} 사이에는 뚜렷한 관계가 보이지 않습니다.`;
  };

  const xAttrInfo = attributes.find(a => a.key === xAttribute)!;
  const yAttrInfo = attributes.find(a => a.key === yAttribute)!;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">
          🕵️ 코난의 데이터 상관관계 분석
        </h1>
        <p className="text-gray-600 mb-6">
          학생들의 학습 데이터를 분석해서 변수 간의 숨겨진 관계를 밝혀봅시다!
        </p>
        <div className="bg-indigo-100 border-2 border-indigo-300 rounded-lg p-4 mb-6">
          <p className="text-indigo-900 font-medium">
            🔍 코난: "두 변수를 선택해서 상관관계를 분석해보세요. 어떤 패턴이 보이나요?"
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

        {/* 원본 데이터 테이블 */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3">📊 학생 데이터</h3>
          <div className="overflow-x-auto bg-gray-50 rounded-lg p-4">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-gray-300">
                  <th className="px-4 py-2 text-left">학생</th>
                  {attributes.map(attr => (
                    <th key={attr.key} className="px-4 py-2 text-right">
                      {attr.name}<br/>
                      <span className="text-xs text-gray-500">({attr.unit})</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {studentData.map((student, idx) => (
                  <tr key={idx} className="border-b border-gray-200 hover:bg-blue-50">
                    <td className="px-4 py-2 font-medium">{student.학생}</td>
                    <td className="px-4 py-2 text-right">{student.수학}</td>
                    <td className="px-4 py-2 text-right">{student.과학}</td>
                    <td className="px-4 py-2 text-right">{student.영어}</td>
                    <td className="px-4 py-2 text-right">{student.독서시간}</td>
                    <td className="px-4 py-2 text-right">{student.운동시간}</td>
                    <td className="px-4 py-2 text-right">{student.수면시간}</td>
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
              {attributes.map(attr => (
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
              {attributes.map(attr => (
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