'use client';

import { useState, useMemo } from 'react';

interface DataRow {
  name: string;
  [key: string]: number | string;
}

interface BoxPlotStats {
  min: number;
  Q1: number;
  Q2: number;
  Q3: number;
  max: number;
  IQR: number;
}

export default function NormalizationActivity() {
  const [selectedDataset, setSelectedDataset] = useState<'student' | 'weather' | 'metal'>('student');
  const [normMethod, setNormMethod] = useState<'none' | 'minmax' | 'zscore'>('none');

  const datasets = {
    student: {
      name: '📚 학생 성적 데이터',
      description: '수학, 영어, 과학 점수를 0~1 사이로 정규화',
      original: [
        { name: '철수', math: 85, english: 72, science: 90 },
        { name: '영희', math: 92, english: 88, science: 78 },
        { name: '민수', math: 78, english: 95, science: 85 },
        { name: '지영', math: 88, english: 80, science: 92 },
        { name: '동욱', math: 95, english: 85, science: 88 },
      ],
      attributes: ['math', 'english', 'science'],
      labels: { math: '수학', english: '영어', science: '과학' }
    },
    weather: {
      name: '🌡️ 울릉도 기상 데이터',
      description: '기온(°C), 풍속(m/s), 습도(%)를 통일된 척도로 변환',
      original: [
        { name: '1월', temp: 2, wind: 8.2, humidity: 65 },
        { name: '2월', temp: 3, wind: 7.5, humidity: 62 },
        { name: '3월', temp: 7, wind: 9.1, humidity: 68 },
        { name: '4월', temp: 12, wind: 6.8, humidity: 70 },
        { name: '5월', temp: 16, wind: 5.5, humidity: 72 },
      ],
      attributes: ['temp', 'wind', 'humidity'],
      labels: { temp: '기온', wind: '풍속', humidity: '습도' }
    },
    metal: {
      name: '🏭 중금속 측정 데이터 (2025년)',
      description: '납, 철, 알루미늄 등 서로 다른 범위의 중금속 농도를 정규화',
      original: [
        { name: '1월', lead: 0.09149, iron: 0.52214, aluminum: 0.15720, calcium: 0.45158, magnesium: 0.11938 },
        { name: '2월', lead: 0.07537, iron: 0.27262, aluminum: 0.07042, calcium: 0.20955, magnesium: 0.07750 },
        { name: '3월', lead: 0.04610, iron: 0.58333, aluminum: 0.23108, calcium: 0.70332, magnesium: 0.18003 },
        { name: '4월', lead: 0.05360, iron: 0.74231, aluminum: 0.29929, calcium: 0.77904, magnesium: 0.36815 },
        { name: '5월', lead: 0.03667, iron: 0.49613, aluminum: 0.20874, calcium: 0.45046, magnesium: 0.18034 },
      ],
      attributes: ['lead', 'iron', 'aluminum', 'calcium', 'magnesium'],
      labels: { lead: '납', iron: '철', aluminum: '알루미늄', calcium: '칼슘', magnesium: '마그네슘' }
    }
  };

  const currentDataset = datasets[selectedDataset];

  // Min-Max 정규화: (x - min) / (max - min)
  const minMaxNormalize = (data: DataRow[], attr: string): DataRow[] => {
    const values = data.map(d => d[attr] as number);
    const min = Math.min(...values);
    const max = Math.max(...values);
    return data.map(d => ({
      ...d,
      [attr]: Number(((d[attr] as number - min) / (max - min)).toFixed(3))
    }));
  };

  // Z-Score 정규화: (x - mean) / std
  const zScoreNormalize = (data: DataRow[], attr: string): DataRow[] => {
    const values = data.map(d => d[attr] as number);
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
    const std = Math.sqrt(variance);
    return data.map(d => ({
      ...d,
      [attr]: Number(((d[attr] as number - mean) / std).toFixed(3))
    }));
  };

  const normalizeData = (): DataRow[] => {
    let result: DataRow[] = [...currentDataset.original] as DataRow[];
    if (normMethod === 'none') return result;

    currentDataset.attributes.forEach(attr => {
      if (normMethod === 'minmax') {
        result = minMaxNormalize(result, attr);
      } else if (normMethod === 'zscore') {
        result = zScoreNormalize(result, attr);
      }
    });
    return result;
  };

  const normalizedData = normalizeData();

  // 박스플롯 통계 계산
  const calculateBoxPlotStats = (values: number[]): BoxPlotStats => {
    const sorted = [...values].sort((a, b) => a - b);
    const n = sorted.length;
    
    const q1Index = Math.floor(n * 0.25);
    const q2Index = Math.floor(n * 0.5);
    const q3Index = Math.floor(n * 0.75);
    
    const Q1 = sorted[q1Index];
    const Q2 = sorted[q2Index];
    const Q3 = sorted[q3Index];
    const IQR = Q3 - Q1;
    
    const min = sorted[0];
    const max = sorted[n - 1];
    
    return { min, Q1, Q2, Q3, max, IQR };
  };

  // 각 속성의 원본 및 정규화된 통계 계산
  const getAttributeStats = (attr: string) => {
    const originalValues = currentDataset.original.map(d => (d as any)[attr] as number);
    const normalizedValues = normalizedData.map(d => (d as any)[attr] as number);
    
    return {
      original: calculateBoxPlotStats(originalValues),
      normalized: calculateBoxPlotStats(normalizedValues),
      originalValues,
      normalizedValues
    };
  };

  // 박스플롯 SVG 컴포넌트 - 모든 속성을 한 그래프에 표시
  const AllAttributesBoxPlot = ({ isOriginal }: { isOriginal: boolean }) => {
    const width = 800;
    const height = 400;
    const padding = { top: 60, right: 40, bottom: 80, left: 80 };
    const plotHeight = height - padding.top - padding.bottom;
    const plotWidth = width - padding.left - padding.right;
    
    const attributes = currentDataset.attributes;
    const boxWidth = 60;
    const spacing = plotWidth / attributes.length;
    
    // 전체 데이터의 최소/최대값 찾기 (공통 Y축 스케일)
    let allValues: number[] = [];
    attributes.forEach(attr => {
      const values = isOriginal 
        ? currentDataset.original.map(d => (d as any)[attr] as number)
        : normalizedData.map(d => (d as any)[attr] as number);
      allValues = [...allValues, ...values];
    });
    
    const globalMin = Math.min(...allValues);
    const globalMax = Math.max(...allValues);
    const range = globalMax - globalMin;
    
    const scale = (value: number) => {
      if (range === 0) return padding.top + plotHeight / 2;
      return padding.top + plotHeight - ((value - globalMin) / range) * plotHeight;
    };
    
    const colors = isOriginal 
      ? { box: '#93c5fd', stroke: '#3b82f6', median: '#1e40af', text: '#374151' }
      : { box: '#fbcfe8', stroke: '#ec4899', median: '#be185d', text: '#ec4899' };
    
    return (
      <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        {/* 제목 */}
        <text x={width / 2} y={30} textAnchor="middle" fontSize="18" fontWeight="bold" fill={colors.text}>
          {isOriginal ? '원본 데이터 - 서로 다른 범위' : '정규화 후 - 통일된 범위'}
        </text>
        
        {/* Y축 */}
        <line x1={padding.left} y1={padding.top} x2={padding.left} y2={height - padding.bottom} 
              stroke="#d1d5db" strokeWidth="2" />
        
        {/* Y축 레이블 */}
        <text x={padding.left - 50} y={padding.top - 10} fontSize="12" fill="#6b7280">
          {globalMax.toFixed(isOriginal ? 0 : 2)}
        </text>
        <text x={padding.left - 50} y={height - padding.bottom + 5} fontSize="12" fill="#6b7280">
          {globalMin.toFixed(isOriginal ? 0 : 2)}
        </text>
        
        {attributes.map((attr, idx) => {
          const values = isOriginal 
            ? currentDataset.original.map(d => (d as any)[attr] as number)
            : normalizedData.map(d => (d as any)[attr] as number);
          
          const stats = calculateBoxPlotStats(values);
          const centerX = padding.left + (idx + 0.5) * spacing;
          
          return (
            <g key={attr}>
              {/* Whiskers */}
              <line x1={centerX} y1={scale(stats.min)} 
                    x2={centerX} y2={scale(stats.Q1)} 
                    stroke={colors.stroke} strokeWidth="2" />
              <line x1={centerX} y1={scale(stats.Q3)} 
                    x2={centerX} y2={scale(stats.max)} 
                    stroke={colors.stroke} strokeWidth="2" />
              
              {/* Whisker 끝 */}
              <line x1={centerX - 15} y1={scale(stats.min)} 
                    x2={centerX + 15} y2={scale(stats.min)} 
                    stroke={colors.stroke} strokeWidth="2" />
              <line x1={centerX - 15} y1={scale(stats.max)} 
                    x2={centerX + 15} y2={scale(stats.max)} 
                    stroke={colors.stroke} strokeWidth="2" />
              
              {/* 박스 */}
              <rect x={centerX - boxWidth / 2} y={scale(stats.Q3)} 
                    width={boxWidth} height={scale(stats.Q1) - scale(stats.Q3)} 
                    fill={colors.box} stroke={colors.stroke} strokeWidth="2" />
              
              {/* 중앙값 */}
              <line x1={centerX - boxWidth / 2} y1={scale(stats.Q2)} 
                    x2={centerX + boxWidth / 2} y2={scale(stats.Q2)} 
                    stroke={colors.median} strokeWidth="3" />
              
              {/* 통계값 레이블 (간소화) */}
              <text x={centerX + boxWidth / 2 + 5} y={scale(stats.max)} fontSize="9" fill={colors.text}>
                {stats.max.toFixed(isOriginal ? 1 : 2)}
              </text>
              <text x={centerX + boxWidth / 2 + 5} y={scale(stats.Q2)} fontSize="9" fill={colors.median} fontWeight="bold">
                {stats.Q2.toFixed(isOriginal ? 1 : 2)}
              </text>
              <text x={centerX + boxWidth / 2 + 5} y={scale(stats.min)} fontSize="9" fill={colors.text}>
                {stats.min.toFixed(isOriginal ? 1 : 2)}
              </text>
              
              {/* 속성 이름 */}
              <text x={centerX} y={height - padding.bottom + 25} textAnchor="middle" 
                    fontSize="13" fontWeight="bold" fill={colors.text}>
                {(currentDataset.labels as any)[attr]}
              </text>
              
              {/* 범위 정보 */}
              <text x={centerX} y={height - padding.bottom + 45} textAnchor="middle" 
                    fontSize="10" fill="#6b7280">
                범위: {(stats.max - stats.min).toFixed(isOriginal ? 1 : 3)}
              </text>
              <text x={centerX} y={height - padding.bottom + 60} textAnchor="middle" 
                    fontSize="10" fill="#6b7280">
                IQR: {stats.IQR.toFixed(isOriginal ? 1 : 3)}
              </text>
            </g>
          );
        })}
        
        {/* 하단 설명 */}
        <rect x={padding.left} y={height - 25} width={20} height={15} fill={colors.box} stroke={colors.stroke} strokeWidth="1" />
        <text x={padding.left + 25} y={height - 13} fontSize="11" fill="#374151">
          박스: Q1~Q3 (중간 50%)
        </text>
        
        <line x1={padding.left + 200} y1={height - 17} x2={padding.left + 220} y2={height - 17} 
              stroke={colors.median} strokeWidth="3" />
        <text x={padding.left + 225} y={height - 13} fontSize="11" fill="#374151">
          중앙값 (Q2)
        </text>
        
        <line x1={padding.left + 350} y1={height - 17} x2={padding.left + 370} y2={height - 17} 
              stroke={colors.stroke} strokeWidth="2" />
        <text x={padding.left + 375} y={height - 13} fontSize="11" fill="#374151">
          수염: 최소~최대
        </text>
      </svg>
    );
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">
          🕵️ 코난의 데이터 정규화 수사
        </h1>
        <p className="text-gray-600 mb-6">
          서로 다른 단위와 범위를 가진 데이터를 통일된 척도로 변환해서 공정하게 비교해봅시다!
        </p>
        <div className="bg-pink-100 border-2 border-pink-300 rounded-lg p-4 mb-6">
          <p className="text-pink-900 font-medium">
            🔍 코난: "수학 점수는 0~100점, 풍속은 0~20m/s... 단위가 다르면 비교가 어려워. 정규화로 같은 척도로 만들어야 해!"
          </p>
        </div>

        {/* 학습 목표 */}
        <div className="bg-pink-50 border-l-4 border-pink-500 p-4 mb-6">
          <h3 className="font-semibold text-pink-900 mb-2">📚 학습 목표</h3>
          <ul className="text-pink-800 space-y-1 text-sm">
            <li>• 데이터 정규화의 필요성과 개념을 이해한다</li>
            <li>• Min-Max 정규화와 Z-Score 표준화 방법을 비교한다</li>
            <li>• 서로 다른 단위의 데이터를 통일된 척도로 변환할 수 있다</li>
            <li>• 정규화가 데이터 분석에 미치는 영향을 파악한다</li>
          </ul>
        </div>

        {/* 데이터셋 선택 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            📊 분석할 데이터셋 선택
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {Object.entries(datasets).map(([key, dataset]) => (
              <button
                key={key}
                onClick={() => setSelectedDataset(key as any)}
                className={`p-4 rounded-lg border-2 text-left transition-all ${
                  selectedDataset === key
                    ? 'border-pink-500 bg-pink-50 shadow-lg'
                    : 'border-gray-300 bg-white hover:border-pink-300'
                }`}
              >
                <div className="font-bold text-lg mb-1">{dataset.name}</div>
                <div className="text-sm text-gray-600">{dataset.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* 정규화 방법 선택 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            🔧 정규화 방법 선택
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button
              onClick={() => setNormMethod('none')}
              className={`px-4 py-3 rounded-lg font-semibold transition-colors ${
                normMethod === 'none'
                  ? 'bg-gray-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              원본 데이터
            </button>
            <button
              onClick={() => setNormMethod('minmax')}
              className={`px-4 py-3 rounded-lg font-semibold transition-colors ${
                normMethod === 'minmax'
                  ? 'bg-pink-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Min-Max 정규화
            </button>
            <button
              onClick={() => setNormMethod('zscore')}
              className={`px-4 py-3 rounded-lg font-semibold transition-colors ${
                normMethod === 'zscore'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Z-Score 표준화
            </button>
          </div>
        </div>

        {/* 설명 */}
        {normMethod !== 'none' && (
          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
            <h4 className="font-semibold text-blue-900 mb-2">
              {normMethod === 'minmax' ? '📐 Min-Max 정규화' : '📊 Z-Score 표준화'}
            </h4>
            {normMethod === 'minmax' ? (
              <div className="text-blue-800 text-sm">
                <p className="mb-2">
                  <strong>공식:</strong> (값 - 최솟값) / (최댓값 - 최솟값)
                </p>
                <p className="mb-2">
                  <strong>결과:</strong> 모든 값이 0~1 사이로 변환됨
                </p>
                <p>
                  <strong>효과:</strong> 데이터의 분포는 유지되면서 범위만 [0, 1]로 축소됩니다. 박스플롯에서 Q1, Q2, Q3의 상대적 위치는 동일하게 유지됩니다.
                </p>
              </div>
            ) : (
              <div className="text-blue-800 text-sm">
                <p className="mb-2">
                  <strong>공식:</strong> (값 - 평균) / 표준편차
                </p>
                <p className="mb-2">
                  <strong>결과:</strong> 평균 0, 표준편차 1인 분포로 변환됨
                </p>
                <p>
                  <strong>효과:</strong> 데이터가 평균을 중심으로 재배치되며, 표준편차를 기준으로 스케일이 조정됩니다. 음수 값이 나올 수 있습니다.
                </p>
              </div>
            )}
          </div>
        )}

        {/* 박스플롯 비교 */}
        {normMethod !== 'none' && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">
              📦 박스플롯으로 정규화 전후 비교
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              모든 속성을 한 그래프에 표시하여 범위를 비교합니다. 
              정규화 전에는 각 속성이 서로 다른 범위를 가지지만, 정규화 후에는 모두 통일된 범위로 변환됩니다!
            </p>
            
            {/* 원본 데이터 박스플롯 */}
            <div className="bg-white rounded-lg p-6 shadow border-2 border-blue-300 mb-4">
              <AllAttributesBoxPlot isOriginal={true} />
            </div>
            
            {/* 정규화 데이터 박스플롯 */}
            <div className="bg-white rounded-lg p-6 shadow border-2 border-pink-300">
              <AllAttributesBoxPlot isOriginal={false} />
            </div>
            
            {/* 비교 설명 */}
            <div className="mt-4 bg-gradient-to-r from-blue-50 to-pink-50 rounded-lg p-4 border-2 border-purple-300">
              <h4 className="font-semibold text-purple-900 mb-2">🔍 핵심 비교 포인트</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="bg-blue-100 rounded p-3">
                  <p className="font-bold text-blue-900 mb-1">원본 데이터 (위)</p>
                  <ul className="text-blue-800 space-y-1 text-xs">
                    <li>✗ 각 속성마다 범위가 다름</li>
                    <li>✗ 직접 비교가 어려움</li>
                    <li>✗ 큰 값이 작은 값을 압도</li>
                  </ul>
                </div>
                <div className="bg-pink-100 rounded p-3">
                  <p className="font-bold text-pink-900 mb-1">정규화 후 (아래)</p>
                  <ul className="text-pink-800 space-y-1 text-xs">
                    <li>✓ 모든 속성이 같은 범위</li>
                    <li>✓ 공정한 비교 가능</li>
                    <li>✓ 균형잡힌 분석</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {normMethod === 'none' && (
          <div className="mb-6 bg-gray-100 rounded-lg p-8 text-center">
            <p className="text-gray-600 text-lg mb-2">
              ⬆️ 위에서 정규화 방법을 선택하면
            </p>
            <p className="text-gray-800 font-semibold text-xl">
              정규화 전후 박스플롯 비교를 확인할 수 있습니다
            </p>
          </div>
        )}

        {/* 데이터 비교 테이블 */}
        {normMethod !== 'none' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* 원본 데이터 */}
            <div className="bg-gray-50 rounded-lg p-6 border-2 border-gray-300">
              <h3 className="text-lg font-semibold mb-4">📋 원본 데이터</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b-2 border-gray-300">
                      <th className="p-2 text-left">이름</th>
                      {currentDataset.attributes.map(attr => (
                        <th key={attr} className="p-2 text-right">
                          {(currentDataset.labels as any)[attr]}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {currentDataset.original.map((row, idx) => (
                      <tr key={idx} className="border-b border-gray-200">
                        <td className="p-2">{row.name}</td>
                        {currentDataset.attributes.map(attr => (
                          <td key={attr} className="p-2 text-right font-mono">
                            {(row as any)[attr]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 정규화된 데이터 */}
            <div className="bg-pink-50 rounded-lg p-6 border-2 border-pink-500">
              <h3 className="text-lg font-semibold mb-4">✨ 정규화된 데이터</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b-2 border-pink-300">
                      <th className="p-2 text-left">이름</th>
                      {currentDataset.attributes.map(attr => (
                        <th key={attr} className="p-2 text-right">
                          {(currentDataset.labels as any)[attr]}
                        </th>
                      ))}
                  </tr>
                </thead>
                <tbody>
                  {normalizedData.map((row, idx) => (
                    <tr key={idx} className="border-b border-pink-200">
                      <td className="p-2">{row.name}</td>
                      {currentDataset.attributes.map(attr => (
                        <td key={attr} className="p-2 text-right font-mono text-pink-700 font-bold">
                          {typeof (row as any)[attr] === 'number' ? ((row as any)[attr] as number).toFixed(3) : (row as any)[attr]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 박스플롯 해석 가이드 */}
        {normMethod !== 'none' && (
          <div className="bg-purple-50 rounded-lg p-6 mb-6 border-2 border-purple-300">
            <h4 className="font-semibold text-purple-900 mb-3">📖 박스플롯에서 확인할 점</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="bg-white rounded p-4">
                <h5 className="font-semibold text-blue-900 mb-2">원본 데이터 (파란색 그래프)</h5>
                <ul className="text-gray-700 space-y-1 text-xs">
                  <li>• 각 속성이 서로 다른 Y축 범위를 가짐</li>
                  <li>• 단위가 다르면 직접 비교 불가능</li>
                  <li>• 박스의 높이와 위치가 제각각</li>
                  <li>• 예: 수학(0~100), 독서시간(70~160분)</li>
                </ul>
              </div>
              <div className="bg-white rounded p-4">
                <h5 className="font-semibold text-pink-900 mb-2">정규화 후 (분홍색 그래프)</h5>
                <ul className="text-gray-700 space-y-1 text-xs">
                  <li>• {normMethod === 'minmax' ? '모든 속성이 0~1 범위로 통일' : '평균 0, 표준편차 1로 표준화'}</li>
                  <li>• 같은 Y축 척도로 공정하게 비교 가능</li>
                  <li>• 박스의 상대적 위치와 크기 비교 가능</li>
                  <li>• 속성 간 분산과 중앙값 차이 명확히 드러남</li>
                </ul>
              </div>
            </div>
            <div className="mt-4 bg-white rounded p-3 border-l-4 border-purple-500">
              <p className="text-purple-900 text-sm">
                <strong>💡 핵심:</strong> 정규화는 데이터의 상대적 분포는 유지하면서, 
                모든 변수를 같은 척도로 만듭니다. 이를 통해 여러 속성을 <strong>한눈에 비교</strong>할 수 있게 됩니다!
              </p>
            </div>
          </div>
        )}

        {/* 핵심 정리 */}
        <div className="bg-indigo-50 rounded-lg p-6 border-2 border-indigo-300">
          <h4 className="font-semibold text-indigo-900 mb-3">💡 코난의 정규화 정리 노트</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-indigo-800 text-sm">
            <div>
              <p className="mb-2"><strong>🎯 정규화가 필요한 이유:</strong></p>
              <ul className="list-disc list-inside space-y-1">
                <li>단위가 다른 데이터를 공정하게 비교</li>
                <li>머신러닝 알고리즘 성능 향상</li>
                <li>큰 값이 작은 값을 압도하는 것 방지</li>
              </ul>
            </div>
            <div>
              <p className="mb-2"><strong>📐 방법 선택 기준:</strong></p>
              <ul className="list-disc list-inside space-y-1">
                <li>Min-Max: 분포 유지, 이상치에 민감</li>
                <li>Z-Score: 이상치에 강함, 정규분포 가정</li>
                <li>상황에 맞는 방법을 선택하는 게 중요!</li>
              </ul>
            </div>
          </div>
          <div className="mt-4 bg-white rounded-lg p-3 border border-indigo-300">
            <p className="text-indigo-900 font-medium italic">
              "데이터의 단위를 통일하면 숨겨진 패턴이 더 명확하게 보여. 이게 진짜 공정한 분석이야!" - 코난
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
