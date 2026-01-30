'use client';

import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function StatisticsActivity() {
  const [dataset, setDataset] = useState<number[]>([85, 92, 78, 88, 95, 72, 90, 83, 87, 91]);
  const [customValue, setCustomValue] = useState<string>('');
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    calculateStats();
  }, [dataset]);

  const calculateStats = () => {
    const sorted = [...dataset].sort((a, b) => a - b);
    const sum = sorted.reduce((a, b) => a + b, 0);
    const mean = sum / sorted.length;
    
    const median = sorted.length % 2 === 0
      ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
      : sorted[Math.floor(sorted.length / 2)];
    
    const variance = sorted.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / sorted.length;
    const stdDev = Math.sqrt(variance);
    
    const min = sorted[0];
    const max = sorted[sorted.length - 1];
    const range = max - min;

    // 사분위수 계산
    const q1Index = Math.floor(sorted.length * 0.25);
    const q3Index = Math.floor(sorted.length * 0.75);
    const q1 = sorted[q1Index];
    const q3 = sorted[q3Index];
    const iqr = q3 - q1;

    // 이상치 탐지 (박스플롯 기준)
    const lowerBound = q1 - 1.5 * iqr;
    const upperBound = q3 + 1.5 * iqr;
    const outliers = sorted.filter(val => val < lowerBound || val > upperBound);
    const normalValues = sorted.filter(val => val >= lowerBound && val <= upperBound);
    const whiskerMin = normalValues[0];
    const whiskerMax = normalValues[normalValues.length - 1];

    // 빈도 계산 (mode)
    const frequency: { [key: number]: number } = {};
    sorted.forEach(num => {
      frequency[num] = (frequency[num] || 0) + 1;
    });
    const maxFreq = Math.max(...Object.values(frequency));
    const mode = Object.keys(frequency).filter(key => frequency[Number(key)] === maxFreq).map(Number);

    setStats({
      mean: mean.toFixed(2),
      median: median.toFixed(2),
      mode: mode.join(', '),
      stdDev: stdDev.toFixed(2),
      variance: variance.toFixed(2),
      min,
      max,
      range,
      count: sorted.length,
      q1,
      q3,
      iqr,
      sorted,
      outliers,
      whiskerMin,
      whiskerMax,
    });
  };

  const addValue = () => {
    const num = parseFloat(customValue);
    if (!isNaN(num)) {
      setDataset([...dataset, num]);
      setCustomValue('');
    }
  };

  const removeLastValue = () => {
    if (dataset.length > 3) {
      setDataset(dataset.slice(0, -1));
    }
  };

  const resetDataset = () => {
    setDataset([85, 92, 78, 88, 95, 72, 90, 83, 87, 91]);
  };

  const chartData = dataset.map((value, index) => ({
    index: index + 1,
    value,
  }));

  const frequencyData = Object.entries(
    dataset.reduce((acc: { [key: number]: number }, val) => {
      acc[val] = (acc[val] || 0) + 1;
      return acc;
    }, {})
  ).map(([value, count]) => ({
    value: Number(value),
    count,
  })).sort((a, b) => a.value - b.value);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">
          🕵️ 코난의 용의자 신체 데이터 분석
        </h1>
        <p className="text-gray-600 mb-6">
          범행 현장에서 수집한 용의자들의 키 데이터를 통계 분석해서 범인의 특징을 찾아봅시다!
        </p>

        <div className="bg-red-100 border-2 border-red-300 rounded-lg p-4 mb-6">
          <p className="text-red-900 font-medium">
            🔍 코난: "목격자들이 본 용의자들의 키를 분석하면 범인의 윤곽이 보일 거야. 평균, 중앙값, 그리고 이상한 값(이상치)도 주목해봐!"
          </p>
        </div>

        {/* 학습 목표 */}
        <div className="bg-purple-50 border-l-4 border-purple-500 p-4 mb-6">
          <h3 className="font-semibold text-purple-900 mb-2">📚 학습 목표</h3>
          <ul className="text-purple-800 space-y-1 text-sm">
            <li>• 평균, 중앙값, 최빈값 등 대푯값의 의미를 이해한다</li>
            <li>• 표준편차와 사분위수로 데이터 분산을 파악한다</li>
            <li>• 박스플롯을 해석하고 데이터 분포를 분석한다</li>
            <li>• 통계량을 활용하여 데이터의 특성을 설명할 수 있다</li>
          </ul>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* 데이터 입력 */}
          <div className="bg-gray-50 rounded-lg p-6 border-2 border-purple-300">
            <h3 className="text-lg font-semibold mb-4">🔢 용의자 데이터 입력</h3>
            <div className="flex gap-2 mb-4">
              <input
                type="number"
                value={customValue}
                onChange={(e) => setCustomValue(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addValue()}
                placeholder="새 학생 점수 입력 (예: 88점)"
                className="flex-1 px-4 py-2 border-2 border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
              <button
                onClick={addValue}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-semibold"
              >
                ➕ 추가
              </button>
            </div>
            <div className="flex gap-2 mb-4">
              <button
                onClick={removeLastValue}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-semibold"
              >
                ❌ 마지막 제거
              </button>
              <button
                onClick={resetDataset}
                className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 font-semibold"
              >
                🔄 초기화
              </button>
            </div>
            <div className="bg-white rounded p-4 max-h-40 overflow-y-auto border-2 border-purple-200">
              <p className="text-sm font-medium text-gray-700 mb-2">📋 학생 점수 데이터 (점):</p>
              <div className="flex flex-wrap gap-2">
                {dataset.map((val, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium border border-purple-300"
                  >
                    {val}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* 통계량 */}
          <div className="bg-gray-50 rounded-lg p-6 border-2 border-blue-300">
            <h3 className="text-lg font-semibold mb-4">📊 코난의 통계 분석 결과</h3>
            {stats && (
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded p-3 border border-purple-200">
                  <p className="text-sm text-gray-600">📏 평균 점수 (Mean)</p>
                  <p className="text-2xl font-bold text-purple-600">{stats.mean}점</p>
                </div>
                <div className="bg-white rounded p-3 border border-blue-200">
                  <p className="text-sm text-gray-600">🎯 중앙값 (Median)</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.median}점</p>
                </div>
                <div className="bg-white rounded p-3 border border-cyan-200">
                  <p className="text-sm text-gray-600">📉 Q1 (하위 25%)</p>
                  <p className="text-2xl font-bold text-cyan-600">{stats.q1}점</p>
                </div>
                <div className="bg-white rounded p-3 border border-sky-200">
                  <p className="text-sm text-gray-600">📈 Q3 (상위 25%)</p>
                  <p className="text-2xl font-bold text-sky-600">{stats.q3}점</p>
                </div>
                <div className="bg-white rounded p-3 border border-violet-200">
                  <p className="text-sm text-gray-600">📊 IQR (사분범위)</p>
                  <p className="text-2xl font-bold text-violet-600">{stats.iqr}점</p>
                </div>
                <div className="bg-white rounded p-3 border border-green-200">
                  <p className="text-sm text-gray-600">🔢 최빈값 (Mode)</p>
                  <p className="text-2xl font-bold text-green-600">{stats.mode}점</p>
                </div>
                <div className="bg-white rounded p-3 border border-orange-200">
                  <p className="text-sm text-gray-600">📐 표준편차 (SD)</p>
                  <p className="text-2xl font-bold text-orange-600">{stats.stdDev}</p>
                </div>
                <div className="bg-white rounded p-3 border border-amber-200">
                  <p className="text-sm text-gray-600">📏 분산 (Variance)</p>
                  <p className="text-xl font-bold text-amber-600">{stats.variance}</p>
                </div>
                <div className="bg-white rounded p-3 border border-red-200">
                  <p className="text-sm text-gray-600">⬇️ 최솟값</p>
                  <p className="text-2xl font-bold text-red-600">{stats.min}점</p>
                </div>
                <div className="bg-white rounded p-3 border border-indigo-200">
                  <p className="text-sm text-gray-600">⬆️ 최댓값</p>
                  <p className="text-2xl font-bold text-indigo-600">{stats.max}점</p>
                </div>
                <div className="bg-white rounded p-3 border border-pink-200">
                  <p className="text-sm text-gray-600">↕️ 범위 (Range)</p>
                  <p className="text-2xl font-bold text-pink-600">{stats.range}점</p>
                </div>
                <div className="bg-white rounded p-3 border border-teal-200">
                  <p className="text-sm text-gray-600">👥 학생 수</p>
                  <p className="text-2xl font-bold text-teal-600">{stats.count}명</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 차트 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* 박스플롯 */}
          <div className="bg-gray-50 rounded-lg p-6 border-2 border-purple-300">
            <h3 className="text-lg font-semibold mb-2">📦 박스플롯 (Box Plot)</h3>
            <p className="text-sm text-gray-600 mb-4">코난: "박스플롯으로 점수 분포를 한눈에 파악할 수 있어!"</p>
            {stats && (
              <div className="relative h-[250px] flex items-center justify-center">
                {/* Y축 눈금 */}
                <div className="absolute left-0 top-0 bottom-0 w-12 flex flex-col justify-between text-xs text-gray-600">
                  <span>{stats.max}</span>
                  <span>{stats.q3}</span>
                  <span>{stats.median}</span>
                  <span>{stats.q1}</span>
                  <span>{stats.min}</span>
                </div>
                
                {/* 박스플롯 그래프 */}
                <div className="flex-1 h-full flex items-center justify-center pl-12 pr-4">
                  <div className="relative w-32" style={{ height: '100%' }}>
                    {/* 전체 범위에 대한 스케일 계산 */}
                    {(() => {
                      const range = stats.max - stats.min;
                      const getPosition = (value: number) => {
                        return ((stats.max - value) / range) * 100;
                      };
                      
                      return (
                        <>
                          {/* 수염 (Whiskers) - whiskerMax까지 */}
                          <div 
                            className="absolute left-1/2 transform -translate-x-1/2 w-0.5 bg-gray-600"
                            style={{
                              top: `${getPosition(stats.whiskerMax)}%`,
                              height: `${getPosition(stats.q3) - getPosition(stats.whiskerMax)}%`
                            }}
                          />
                          
                          {/* 수염 (Whiskers) - whiskerMin까지 */}
                          <div 
                            className="absolute left-1/2 transform -translate-x-1/2 w-0.5 bg-gray-600"
                            style={{
                              top: `${getPosition(stats.q1)}%`,
                              height: `${getPosition(stats.whiskerMin) - getPosition(stats.q1)}%`
                            }}
                          />
                          
                          {/* whiskerMax 선 */}
                          <div 
                            className="absolute left-1/4 w-1/2 h-0.5 bg-gray-700"
                            style={{ top: `${getPosition(stats.whiskerMax)}%` }}
                          />
                          
                          {/* whiskerMin 선 */}
                          <div 
                            className="absolute left-1/4 w-1/2 h-0.5 bg-gray-700"
                            style={{ top: `${getPosition(stats.whiskerMin)}%` }}
                          />
                          
                          {/* 이상치 점들 */}
                          {stats.outliers.map((outlier: number, idx: number) => (
                            <div
                              key={idx}
                              className="absolute left-1/2 transform -translate-x-1/2 w-3 h-3 bg-red-500 rounded-full border-2 border-red-700"
                              style={{ top: `${getPosition(outlier)}%` }}
                              title={`이상치: ${outlier}`}
                            />
                          ))}
                          
                          {/* 박스 (Q1 ~ Q3) */}
                          <div 
                            className="absolute left-0 w-full bg-gradient-to-b from-cyan-300 to-sky-300 border-2 border-blue-500 rounded"
                            style={{
                              top: `${getPosition(stats.q3)}%`,
                              height: `${getPosition(stats.q1) - getPosition(stats.q3)}%`
                            }}
                          >
                            {/* 중앙값 선 (Q2) */}
                            <div 
                              className="absolute left-0 w-full h-1 bg-blue-800"
                              style={{
                                top: `${((parseFloat(stats.median) - stats.q3) / (stats.q1 - stats.q3)) * 100}%`
                              }}
                            />
                          </div>
                          
                          {/* 라벨 */}
                          <div className="absolute -right-20 top-0 bottom-0 flex flex-col justify-between text-xs font-semibold">
                            <span className="text-indigo-700" style={{ transform: `translateY(${getPosition(stats.max)}px)` }}>최댓값</span>
                            <span className="text-sky-700" style={{ transform: `translateY(${getPosition(stats.q3)}px)` }}>Q3</span>
                            <span className="text-blue-700" style={{ transform: `translateY(${getPosition(parseFloat(stats.median))}px)` }}>Q2</span>
                            <span className="text-cyan-700" style={{ transform: `translateY(${getPosition(stats.q1)}px)` }}>Q1</span>
                            <span className="text-red-700" style={{ transform: `translateY(${getPosition(stats.min)}px)` }}>최솟값</span>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>
            )}
            <div className="mt-4 text-xs text-gray-600">
              <p className="text-center mb-2"><strong>박스플롯 해석</strong></p>
              <div className="grid grid-cols-2 gap-2 text-left">
                <p>• 박스: Q1~Q3 (중간 50%)</p>
                <p>• 굵은 선: 중앙값 (Q2)</p>
                <p>• 수염: 정상 범위</p>
                <p>• 🔴 빨간점: 이상치</p>
              </div>
              {stats && stats.outliers.length > 0 && (
                <div className="mt-2 p-2 bg-red-50 rounded border border-red-200">
                  <p className="text-red-800 font-semibold">
                    🚨 의심 용의자 발견! 이상한 키: {stats.outliers.join(', ')} cm
                  </p>
                  <p className="text-red-700 text-xs mt-1">
                    코난: "이상치는 Q1 - 1.5×IQR 미만 또는 Q3 + 1.5×IQR 초과인 값이야!"
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-6 border-2 border-green-300">
            <h3 className="text-lg font-semibold mb-2">📊 키 분포 그래프</h3>
            <p className="text-sm text-gray-600 mb-4">각 키 값이 몇 명씩 나타나는지 확인해보세요!</p>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={frequencyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="value" label={{ value: '키 (cm)', position: 'insideBottom', offset: -5 }} />
                <YAxis label={{ value: '용의자 수', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 정렬된 데이터 표시 */}
        {stats && (
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-6 mb-6 border-2 border-purple-300">
            <h3 className="text-lg font-semibold mb-2 text-purple-900">📏 용의자 키 정렬 (작은 순 → 큰 순)</h3>
            <p className="text-sm text-purple-700 mb-4">코난: "데이터를 정렬하면 사분위수를 쉽게 찾을 수 있어!"</p>
            <div className="bg-white rounded-lg p-4 mb-4 border border-purple-200">
              <div className="flex flex-wrap gap-2 justify-center">
                {stats.sorted.map((val: number, idx: number) => {
                  let bgColor = 'bg-gray-100 text-gray-800';
                  let label = '';
                  
                  if (val === stats.min) {
                    bgColor = 'bg-red-200 text-red-900 ring-2 ring-red-400';
                    label = '최솟값';
                  } else if (val === stats.max) {
                    bgColor = 'bg-indigo-200 text-indigo-900 ring-2 ring-indigo-400';
                    label = '최댓값';
                  } else if (val === stats.q1) {
                    bgColor = 'bg-cyan-200 text-cyan-900 ring-2 ring-cyan-400';
                    label = 'Q1';
                  } else if (val === stats.q3) {
                    bgColor = 'bg-sky-200 text-sky-900 ring-2 ring-sky-400';
                    label = 'Q3';
                  } else if (parseFloat(stats.median) === val) {
                    bgColor = 'bg-blue-200 text-blue-900 ring-2 ring-blue-400';
                    label = 'Q2(중앙값)';
                  }
                  
                  return (
                    <div key={idx} className="relative">
                      <span className={`px-4 py-2 rounded-lg text-lg font-bold ${bgColor}`}>
                        {val}
                      </span>
                      {label && (
                        <span className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs font-semibold whitespace-nowrap">
                          {label}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-red-200 ring-2 ring-red-400 rounded"></div>
                <span>최솟값</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-cyan-200 ring-2 ring-cyan-400 rounded"></div>
                <span>Q1 (25%)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-200 ring-2 ring-blue-400 rounded"></div>
                <span>Q2 (50%, 중앙값)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-sky-200 ring-2 ring-sky-400 rounded"></div>
                <span>Q3 (75%)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-200 ring-2 ring-indigo-400 rounded"></div>
                <span>최댓값</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gray-100 rounded"></div>
                <span>일반 데이터</span>
              </div>
            </div>

            <div className="mt-4 bg-purple-100 rounded p-3 border border-purple-300">
              <p className="text-sm text-purple-900">
                <strong>💡 사분위수란?</strong> 데이터를 4등분하는 값입니다.<br/>
                • Q1: 하위 25% 지점 (용의자 중 작은 키 그룹)<br/>
                • Q2: 하위 50% 지점 = 중앙값 (딱 중간 키)<br/>
                • Q3: 하위 75% 지점 (용의자 중 큰 키 그룹)<br/>
                • IQR (사분위수 범위) = Q3 - Q1 = {stats.iqr} cm (중간 50%의 키 범위)
              </p>
            </div>
          </div>
        )}

        <div className="bg-indigo-50 rounded-lg p-6 border-2 border-indigo-300">
          <h4 className="font-semibold text-indigo-900 mb-3">🎓 코난의 통계량 정리 노트</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-indigo-800">
            <div>
              <p className="mb-2"><strong>📏 평균:</strong> 모든 키를 더해서 인원수로 나눈 값</p>
              <p className="mb-2"><strong>🎯 중앙값 (Q2):</strong> 키를 정렬했을 때 딱 가운데 값</p>
              <p className="mb-2"><strong>🔢 최빈값:</strong> 가장 많이 나타나는 키</p>
              <p className="mb-2"><strong>📐 표준편차:</strong> 키가 평균에서 얼마나 퍼져있는지</p>
            </div>
            <div>
              <p className="mb-2"><strong>📊 Q1, Q3:</strong> 데이터를 4등분하는 기준점</p>
              <p className="mb-2"><strong>↕️ IQR:</strong> 중간 50% 용의자의 키 범위 (Q3-Q1)</p>
              <p className="mb-2"><strong>📏 범위:</strong> 가장 큰 키 - 가장 작은 키</p>
              <p><strong>💡 코난 팁:</strong> 이상한 키가 있으면 평균보다 중앙값이 더 정확해!</p>
            </div>
          </div>
          <div className="mt-4 bg-red-100 border border-red-300 rounded p-3">
            <p className="text-red-900 font-medium italic">
              "통계량을 정확히 이해하면 범인의 특징을 빠르게 파악할 수 있어. 진실은 언제나 데이터 속에 있어!" - 코난
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
