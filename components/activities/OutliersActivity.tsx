'use client';

import { useState, useMemo } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { AlertTriangle, CheckCircle, Info } from 'lucide-react';

interface DataPoint {
  id: number;
  diameter: number;
  name: string;
  isOutlier?: boolean;
}

// 사과 품질 데이터 (직경 단위: mm)
const appleData: DataPoint[] = [
  { id: 1, diameter: 75, name: '사과1' },
  { id: 2, diameter: 78, name: '사과2' },
  { id: 3, diameter: 45, name: '사과3' },  // 이상치: 직경 너무 작음
  { id: 4, diameter: 80, name: '사과4' },
  { id: 5, diameter: 82, name: '사과5' },
  { id: 6, diameter: 77, name: '사과6' },
  { id: 7, diameter: 79, name: '사과7' },
  { id: 8, diameter: 120, name: '사과8' },  // 이상치: 직경 너무 큼
  { id: 9, diameter: 76, name: '사과9' },
  { id: 10, diameter: 81, name: '사과10' },
  { id: 11, diameter: 78, name: '사과11' },
  { id: 12, diameter: 30, name: '사과12' }, // 이상치: 직경 매우 작음
  { id: 13, diameter: 83, name: '사과13' },
  { id: 14, diameter: 74, name: '사과14' },
  { id: 15, diameter: 80, name: '사과15' },
];

// 사분위수 및 이상치 경계 계산
function calculateBoxPlotStats(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  
  const q1Index = Math.floor(n * 0.25);
  const q2Index = Math.floor(n * 0.5);
  const q3Index = Math.floor(n * 0.75);
  
  const Q1 = sorted[q1Index];
  const Q2 = sorted[q2Index];  // 중앙값
  const Q3 = sorted[q3Index];
  const IQR = Q3 - Q1;
  
  const lowerBound = Q1 - 1.5 * IQR;
  const upperBound = Q3 + 1.5 * IQR;
  
  const min = Math.min(...sorted.filter(v => v >= lowerBound));
  const max = Math.max(...sorted.filter(v => v <= upperBound));
  
  return { Q1, Q2, Q3, IQR, lowerBound, upperBound, min, max };
}

export default function OutliersActivity() {
  const [detectionMethod, setDetectionMethod] = useState<'iqr' | 'zscore'>('iqr');
  const [showOutliers, setShowOutliers] = useState(true);

  const diameters = appleData.map(d => d.diameter);
  const stats = useMemo(() => calculateBoxPlotStats(diameters), []);

  // IQR 방법으로 이상치 판정
  const dataWithOutliers = useMemo(() => {
    if (detectionMethod === 'iqr') {
      return appleData.map(d => ({
        ...d,
        isOutlier: d.diameter < stats.lowerBound || d.diameter > stats.upperBound
      }));
    } else {
      // Z-Score 방법
      const mean = diameters.reduce((a, b) => a + b, 0) / diameters.length;
      const stdDev = Math.sqrt(
        diameters.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / diameters.length
      );
      return appleData.map(d => ({
        ...d,
        isOutlier: Math.abs((d.diameter - mean) / stdDev) > 2
      }));
    }
  }, [detectionMethod, stats, diameters]);

  const outlierCount = dataWithOutliers.filter(d => d.isOutlier).length;
  const normalCount = dataWithOutliers.filter(d => !d.isOutlier).length;

  const chartData = showOutliers 
    ? dataWithOutliers 
    : dataWithOutliers.filter(d => !d.isOutlier);

  // 통계 계산
  const allMean = (diameters.reduce((a, b) => a + b, 0) / diameters.length).toFixed(1);
  const normalMean = dataWithOutliers.filter(d => !d.isOutlier).length > 0
    ? (dataWithOutliers.filter(d => !d.isOutlier).reduce((acc, d) => acc + d.diameter, 0) / 
       dataWithOutliers.filter(d => !d.isOutlier).length).toFixed(1)
    : '0';

  // 박스플롯 SVG 그리기
  const BoxPlot = () => {
    const width = 600;
    const height = 200;
    const padding = 80;
    const plotWidth = width - 2 * padding;
    
    const minValue = Math.min(...diameters);
    const maxValue = Math.max(...diameters);
    const range = maxValue - minValue;
    
    const scale = (value: number) => {
      return padding + ((value - minValue) / range) * plotWidth;
    };
    
    const boxY = height / 2 - 30;
    const boxHeight = 60;
    
    const outliers = dataWithOutliers.filter(d => d.isOutlier);
    
    return (
      <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
        {/* 수평 축 */}
        <line 
          x1={padding} 
          y1={height / 2} 
          x2={width - padding} 
          y2={height / 2} 
          stroke="#d1d5db" 
          strokeWidth="2" 
        />
        
        {/* Whiskers */}
        <line 
          x1={scale(stats.min)} 
          y1={height / 2} 
          x2={scale(stats.Q1)} 
          y2={height / 2} 
          stroke="#6b7280" 
          strokeWidth="2" 
        />
        <line 
          x1={scale(stats.Q3)} 
          y1={height / 2} 
          x2={scale(stats.max)} 
          y2={height / 2} 
          stroke="#6b7280" 
          strokeWidth="2" 
        />
        
        {/* Whisker 끝 */}
        <line x1={scale(stats.min)} y1={boxY} x2={scale(stats.min)} y2={boxY + boxHeight} stroke="#6b7280" strokeWidth="2" />
        <line x1={scale(stats.max)} y1={boxY} x2={scale(stats.max)} y2={boxY + boxHeight} stroke="#6b7280" strokeWidth="2" />
        
        {/* 박스 (IQR) */}
        <rect 
          x={scale(stats.Q1)} 
          y={boxY} 
          width={scale(stats.Q3) - scale(stats.Q1)} 
          height={boxHeight} 
          fill="#93c5fd" 
          stroke="#3b82f6" 
          strokeWidth="3" 
        />
        
        {/* Q2 (중앙값) */}
        <line 
          x1={scale(stats.Q2)} 
          y1={boxY} 
          x2={scale(stats.Q2)} 
          y2={boxY + boxHeight} 
          stroke="#1e40af" 
          strokeWidth="3" 
        />
        
        {/* 이상치 표시 */}
        {outliers.map((d, idx) => (
          <g key={idx}>
            <circle 
              cx={scale(d.diameter)} 
              cy={height / 2} 
              r="6" 
              fill="#ef4444" 
              stroke="#dc2626" 
              strokeWidth="2" 
            />
            <text 
              x={scale(d.diameter)} 
              y={height / 2 - 15} 
              textAnchor="middle" 
              fontSize="12" 
              fill="#dc2626"
              fontWeight="bold"
            >
              {d.diameter}mm
            </text>
          </g>
        ))}
        
        {/* 레이블 */}
        <text x={scale(stats.min)} y={boxY + boxHeight + 25} textAnchor="middle" fontSize="12" fill="#374151">Min: {stats.min}</text>
        <text x={scale(stats.Q1)} y={boxY - 10} textAnchor="middle" fontSize="13" fill="#1e40af" fontWeight="bold">Q1: {stats.Q1}</text>
        <text x={scale(stats.Q2)} y={boxY + boxHeight + 25} textAnchor="middle" fontSize="13" fill="#1e40af" fontWeight="bold">Q2: {stats.Q2}</text>
        <text x={scale(stats.Q3)} y={boxY - 10} textAnchor="middle" fontSize="13" fill="#1e40af" fontWeight="bold">Q3: {stats.Q3}</text>
        <text x={scale(stats.max)} y={boxY + boxHeight + 25} textAnchor="middle" fontSize="12" fill="#374151">Max: {stats.max}</text>
        
        {/* 경계선 표시 */}
        <line x1={scale(stats.lowerBound)} y1={boxY - 5} x2={scale(stats.lowerBound)} y2={boxY + boxHeight + 5} 
              stroke="#f59e0b" strokeWidth="2" strokeDasharray="5,5" />
        <text x={scale(stats.lowerBound)} y={boxY - 15} textAnchor="middle" fontSize="11" fill="#f59e0b" fontWeight="bold">
          하한: {stats.lowerBound.toFixed(1)}
        </text>
        
        <line x1={scale(stats.upperBound)} y1={boxY - 5} x2={scale(stats.upperBound)} y2={boxY + boxHeight + 5} 
              stroke="#f59e0b" strokeWidth="2" strokeDasharray="5,5" />
        <text x={scale(stats.upperBound)} y={boxY - 15} textAnchor="middle" fontSize="11" fill="#f59e0b" fontWeight="bold">
          상한: {stats.upperBound.toFixed(1)}
        </text>
      </svg>
    );
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">
          🕵️ 코난의 사과 품질 데이터 분석
        </h1>
        <p className="text-gray-600 mb-6">
          사과 농장에서 측정한 직경 데이터 중 비정상적인 값(이상치)을 찾아내고, 박스플롯으로 시각화해봅시다!
        </p>
        <div className="bg-red-100 border-2 border-red-300 rounded-lg p-4 mb-6">
          <p className="text-red-900 font-medium">
            🔍 코난: "대부분의 사과는 비슷한 크기지만, 몇 개가 이상해... 측정 오류이거나 불량 사과일 수 있어!"
          </p>
        </div>

        {/* 학습 목표 */}
        <div className="bg-orange-50 border-l-4 border-orange-500 p-4 mb-6">
          <h3 className="font-semibold text-orange-900 mb-2">📚 학습 목표</h3>
          <ul className="text-orange-800 space-y-1 text-sm">
            <li>• 이상치의 정의와 발생 원인을 이해한다</li>
            <li>• 박스플롯을 통해 이상치를 시각적으로 파악한다</li>
            <li>• 사분위수(Q1, Q2, Q3)와 IQR을 이해한다</li>
            <li>• IQR 방법으로 이상치 경계를 계산한다</li>
          </ul>
        </div>

        {/* 통계 정보 */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
            <p className="text-sm text-blue-800">전체 데이터</p>
            <p className="text-3xl font-bold text-blue-900">{appleData.length}개</p>
          </div>
          <div className="bg-orange-50 border-l-4 border-orange-500 p-4 rounded">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
              <p className="text-sm text-orange-800">이상치</p>
            </div>
            <p className="text-3xl font-bold text-orange-900">{outlierCount}개</p>
          </div>
          <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <p className="text-sm text-green-800">정상 데이터</p>
            </div>
            <p className="text-3xl font-bold text-green-900">{normalCount}개</p>
          </div>
          <div className="bg-purple-50 border-l-4 border-purple-500 p-4 rounded">
            <p className="text-sm text-purple-800">평균 직경</p>
            <p className="text-2xl font-bold text-purple-900">{allMean}mm</p>
          </div>
          <div className="bg-teal-50 border-l-4 border-teal-500 p-4 rounded">
            <p className="text-sm text-teal-800">정상 평균</p>
            <p className="text-2xl font-bold text-teal-900">{normalMean}mm</p>
          </div>
        </div>

        {/* 박스플롯 */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">📦 박스플롯 (Box Plot)</h3>
          <div className="bg-white rounded-lg p-6 shadow-inner">
            <BoxPlot />
          </div>
          
          {/* 사분위수 설명 */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-lg p-4 shadow">
              <h4 className="font-semibold text-indigo-900 mb-3">📊 사분위수 정보</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                  <span className="font-medium">Q1 (1사분위수)</span>
                  <span className="font-bold text-blue-900">{stats.Q1}mm</span>
                </div>
                <div className="flex justify-between items-center p-2 bg-blue-100 rounded">
                  <span className="font-medium">Q2 (중앙값)</span>
                  <span className="font-bold text-blue-900">{stats.Q2}mm</span>
                </div>
                <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                  <span className="font-medium">Q3 (3사분위수)</span>
                  <span className="font-bold text-blue-900">{stats.Q3}mm</span>
                </div>
                <div className="flex justify-between items-center p-2 bg-purple-100 rounded border-2 border-purple-300">
                  <span className="font-medium">IQR (사분위 범위)</span>
                  <span className="font-bold text-purple-900">{stats.IQR}mm</span>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg p-4 shadow">
              <h4 className="font-semibold text-orange-900 mb-3">🚨 이상치 경계</h4>
              <div className="space-y-3 text-sm">
                <div className="p-3 bg-orange-50 rounded border-l-4 border-orange-400">
                  <p className="font-medium text-orange-900 mb-1">하한 (Lower Bound)</p>
                  <p className="text-orange-800">Q1 - 1.5 × IQR = {stats.Q1} - 1.5 × {stats.IQR}</p>
                  <p className="font-bold text-orange-900 text-lg">= {stats.lowerBound.toFixed(1)}mm</p>
                </div>
                <div className="p-3 bg-orange-50 rounded border-l-4 border-orange-400">
                  <p className="font-medium text-orange-900 mb-1">상한 (Upper Bound)</p>
                  <p className="text-orange-800">Q3 + 1.5 × IQR = {stats.Q3} + 1.5 × {stats.IQR}</p>
                  <p className="font-bold text-orange-900 text-lg">= {stats.upperBound.toFixed(1)}mm</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 박스플롯 해석 가이드 */}
        <div className="bg-indigo-50 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4 text-indigo-900">
            📖 박스플롯 읽는 법
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="bg-white rounded p-4">
              <h4 className="font-semibold text-blue-900 mb-2">박스 (Box)</h4>
              <p className="text-gray-700 mb-2">데이터의 중간 50%가 위치한 범위 (Q1 ~ Q3)</p>
              <p className="text-gray-600 text-xs">• 박스 안의 굵은 선: 중앙값 (Q2)</p>
              <p className="text-gray-600 text-xs">• 박스의 길이: IQR (데이터 분산 정도)</p>
            </div>
            <div className="bg-white rounded p-4">
              <h4 className="font-semibold text-blue-900 mb-2">수염 (Whiskers)</h4>
              <p className="text-gray-700 mb-2">정상 범위 내의 최솟값과 최댓값</p>
              <p className="text-gray-600 text-xs">• 왼쪽 수염: 최솟값 (하한 이상인 값 중)</p>
              <p className="text-gray-600 text-xs">• 오른쪽 수염: 최댓값 (상한 이하인 값 중)</p>
            </div>
            <div className="bg-white rounded p-4">
              <h4 className="font-semibold text-red-900 mb-2">이상치 (Outliers)</h4>
              <p className="text-gray-700 mb-2">빨간 점으로 표시된 극단값</p>
              <p className="text-gray-600 text-xs">• 하한보다 작거나 상한보다 큰 값</p>
              <p className="text-gray-600 text-xs">• 측정 오류 또는 특이 케이스</p>
            </div>
            <div className="bg-white rounded p-4">
              <h4 className="font-semibold text-orange-900 mb-2">경계선 (Bounds)</h4>
              <p className="text-gray-700 mb-2">주황 점선으로 표시된 이상치 기준</p>
              <p className="text-gray-600 text-xs">• 이 선 밖의 값은 이상치로 판정</p>
              <p className="text-gray-600 text-xs">• 1.5 × IQR 규칙 적용</p>
            </div>
          </div>
        </div>

        {/* 이상치 탐지 방법 */}
        <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4 text-orange-900">
            🔍 이상치 탐지 방법 선택
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
            <button
              onClick={() => setDetectionMethod('iqr')}
              className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                detectionMethod === 'iqr'
                  ? 'bg-orange-600 text-white shadow-lg'
                  : 'bg-white text-orange-800 hover:bg-orange-100'
              }`}
            >
              <div className="text-left">
                <div className="font-bold">IQR 방법 (추천)</div>
                <div className="text-xs opacity-90">Q1-1.5×IQR ~ Q3+1.5×IQR 범위 밖</div>
              </div>
            </button>
            <button
              onClick={() => setDetectionMethod('zscore')}
              className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                detectionMethod === 'zscore'
                  ? 'bg-orange-600 text-white shadow-lg'
                  : 'bg-white text-orange-800 hover:bg-orange-100'
              }`}
            >
              <div className="text-left">
                <div className="font-bold">Z-Score 방법</div>
                <div className="text-xs opacity-90">평균에서 표준편차 2배 이상 떨어진 값</div>
              </div>
            </button>
          </div>

          <div className="bg-white rounded-lg p-4">
            <div className="flex items-start gap-2 text-sm text-gray-700">
              <Info className="w-5 h-5 flex-shrink-0 mt-0.5 text-blue-600" />
              <div>
                {detectionMethod === 'iqr' ? (
                  <p><strong>IQR 방법:</strong> 데이터 분포에 관계없이 사용할 수 있고, 극단값에 강합니다. 
                  사분위수를 기준으로 하기 때문에 박스플롯과 직관적으로 연결됩니다.</p>
                ) : (
                  <p><strong>Z-Score 방법:</strong> 평균과 표준편차를 사용하는 방법으로, 정규분포를 따르는 
                  데이터에 적합합니다. 평균에서 얼마나 떨어져 있는지를 표준편차 단위로 측정합니다.</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 산점도 */}
        <div className="bg-gray-50 rounded-lg p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">데이터 분포 (산점도)</h3>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showOutliers}
                onChange={(e) => setShowOutliers(e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-sm text-gray-700">🚨 이상치 표시</span>
            </label>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="id" 
                name="사과 번호" 
                label={{ value: '사과 번호', position: 'insideBottom', offset: -5 }} 
              />
              <YAxis 
                dataKey="diameter" 
                name="직경" 
                domain={[0, 'dataMax + 10']}
                label={{ value: '직경 (mm)', angle: -90, position: 'insideLeft' }} 
              />
              <Tooltip 
                cursor={{ strokeDasharray: '3 3' }}
                content={({ payload }) => {
                  if (payload && payload[0]) {
                    const data = payload[0].payload as DataPoint;
                    return (
                      <div className="bg-white p-3 border-2 border-gray-300 rounded shadow-lg">
                        <p className="font-semibold">{data.name}</p>
                        <p className="text-sm">직경: {data.diameter}mm</p>
                        {data.isOutlier && (
                          <p className="text-xs text-red-600 font-bold">⚠️ 이상치</p>
                        )}
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Scatter data={chartData} fill="#8884d8">
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.isOutlier ? '#ef4444' : '#3b82f6'} 
                  />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
              <span className="text-sm text-gray-700">정상 데이터 ({normalCount}개)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-500 rounded-full"></div>
              <span className="text-sm text-gray-700">이상치 ({outlierCount}개)</span>
            </div>
          </div>
        </div>

        {/* 데이터 테이블 */}
        <div className="bg-gray-50 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">📋 상세 데이터 테이블</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-200">
                <tr>
                  <th className="px-4 py-2 text-left">ID</th>
                  <th className="px-4 py-2 text-left">이름</th>
                  <th className="px-4 py-2 text-right">직경 (mm)</th>
                  <th className="px-4 py-2 text-left">상태</th>
                  <th className="px-4 py-2 text-left">판정 근거</th>
                </tr>
              </thead>
              <tbody>
                {dataWithOutliers.map((row) => (
                  <tr key={row.id} className={`border-b ${row.isOutlier ? 'bg-red-50' : 'bg-white'}`}>
                    <td className="px-4 py-2">{row.id}</td>
                    <td className="px-4 py-2">{row.name}</td>
                    <td className="px-4 py-2 text-right font-mono font-semibold">
                      {row.diameter}
                    </td>
                    <td className="px-4 py-2">
                      {row.isOutlier ? (
                        <span className="px-2 py-1 bg-red-200 text-red-800 rounded text-xs font-semibold flex items-center gap-1 w-fit">
                          <AlertTriangle className="w-3 h-3" />
                          이상치
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-green-200 text-green-800 rounded text-xs">
                          정상
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2 text-xs text-gray-600">
                      {row.isOutlier ? (
                        detectionMethod === 'iqr' ? (
                          row.diameter < stats.lowerBound 
                            ? `${stats.lowerBound.toFixed(1)}mm 미만` 
                            : `${stats.upperBound.toFixed(1)}mm 초과`
                        ) : (
                          '평균에서 2σ 이상 떨어짐'
                        )
                      ) : (
                        `${stats.lowerBound.toFixed(1)} ~ ${stats.upperBound.toFixed(1)} 범위 내`
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 학습 가이드 */}
        <div className="bg-indigo-50 rounded-lg p-6">
          <h4 className="font-semibold text-indigo-900 mb-3">💡 이상치 처리 가이드</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-indigo-800 text-sm">
            <div className="bg-white rounded p-4">
              <p className="font-semibold mb-2 text-indigo-900">이상치 확인 절차</p>
              <ol className="space-y-1 list-decimal list-inside">
                <li>박스플롯으로 시각적 확인</li>
                <li>사분위수와 IQR 계산</li>
                <li>이상치 경계선 계산</li>
                <li>경계 밖 데이터 식별</li>
                <li>원인 분석 및 처리 결정</li>
              </ol>
            </div>
            <div className="bg-white rounded p-4">
              <p className="font-semibold mb-2 text-indigo-900">처리 방법</p>
              <ul className="space-y-1">
                <li>• <strong>제거:</strong> 명백한 측정 오류</li>
                <li>• <strong>수정:</strong> 값 교정 가능한 경우</li>
                <li>• <strong>유지:</strong> 실제 극단값인 경우</li>
                <li>• <strong>별도 분석:</strong> 특별한 의미</li>
              </ul>
            </div>
          </div>
          <div className="mt-4 p-3 bg-yellow-100 rounded">
            <p className="text-yellow-900 text-sm">
              <strong>⚠️ 주의:</strong> 이상치가 항상 나쁜 것은 아닙니다! 
              사기 탐지, 희귀 질병 발견, 천재 발굴 등에서는 이상치가 가장 중요한 정보일 수 있습니다.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
