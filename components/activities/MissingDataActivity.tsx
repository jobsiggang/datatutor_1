'use client';

import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { AlertCircle, CheckCircle } from 'lucide-react';

interface DataPoint {
  id: number;
  name: string;
  age: number;
  score: number | null;
  city: string | null;
  isMissing: boolean;
}

export default function MissingDataActivity() {
  const initialData: DataPoint[] = [
    { id: 1, name: '1월', age: 8, score: 5.2, city: '맑음', isMissing: false },
    { id: 2, name: '2월', age: 7, score: null, city: '흐림', isMissing: true },
    { id: 3, name: '3월', age: 9, score: 6.8, city: null, isMissing: true },
    { id: 4, name: '4월', age: 12, score: 4.5, city: '맑음', isMissing: false },
    { id: 5, name: '5월', age: 15, score: null, city: '흐림', isMissing: true },
    { id: 6, name: '6월', age: 18, score: 3.8, city: '비', isMissing: false },
    { id: 7, name: '7월', age: 22, score: 4.2, city: null, isMissing: true },
    { id: 8, name: '8월', age: 24, score: 5.5, city: '맑음', isMissing: false },
    { id: 9, name: '9월', age: 20, score: null, city: '흐림', isMissing: true },
    { id: 10, name: '10월', age: 15, score: 6.3, city: '맑음', isMissing: false },
  ];

  const [data, setData] = useState<DataPoint[]>(initialData);
  const [handlingMethod, setHandlingMethod] = useState<string>('none');

  const handleMissing = (method: string) => {
    setHandlingMethod(method);
    let newData = [...initialData];

    if (method === 'remove') {
      // 결측치가 있는 행 제거
      newData = newData.filter(d => !d.isMissing);
    } else if (method === 'mean') {
      // 평균값으로 대체
      const validScores = newData.filter(d => d.score !== null).map(d => d.score as number);
      const mean = validScores.reduce((a, b) => a + b, 0) / validScores.length;
      newData = newData.map(d => 
        d.score === null ? { ...d, score: Math.round(mean), isMissing: false } : d
      );
    } else if (method === 'median') {
      // 중앙값으로 대체
      const validScores = newData.filter(d => d.score !== null).map(d => d.score as number).sort((a, b) => a - b);
      const median = validScores[Math.floor(validScores.length / 2)];
      newData = newData.map(d => 
        d.score === null ? { ...d, score: median, isMissing: false } : d
      );
    } else if (method === 'forward') {
      // 앞의 값으로 채우기
      let lastValidScore: number | null = null;
      let lastValidCity: string | null = null;
      newData = newData.map(d => {
        if (d.score !== null) lastValidScore = d.score;
        if (d.city !== null) lastValidCity = d.city;
        return {
          ...d,
          score: d.score === null && lastValidScore !== null ? lastValidScore : d.score,
          city: d.city === null && lastValidCity !== null ? lastValidCity : d.city,
          isMissing: d.score === null && lastValidScore === null,
        };
      });
    }

    setData(newData);
  };

  const resetData = () => {
    setData(initialData);
    setHandlingMethod('none');
  };

  const missingCount = data.filter(d => d.isMissing).length;
  const totalCount = data.length;
  const missingPercentage = ((missingCount / initialData.length) * 100).toFixed(1);

  // 차트 데이터
  const chartData = [
    { name: '정상 데이터', count: initialData.length - initialData.filter(d => d.isMissing).length, fill: '#10b981' },
    { name: '결측치', count: initialData.filter(d => d.isMissing).length, fill: '#f59e0b' },
  ];

  const afterChartData = [
    { name: '정상 데이터', count: data.length - data.filter(d => d.isMissing).length, fill: '#10b981' },
    { name: '결측치', count: data.filter(d => d.isMissing).length, fill: '#f59e0b' },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">
          🕵️ 코난의 울릉도 풍속 데이터 분석
        </h1>
        <p className="text-gray-600 mb-6">
          울릉도 기상 관측소의 풍속 데이터에 누락된 값(결측치)이 있어! 월별 날씨 패턴을 분석하기 위해 빈 데이터를 처리해봅시다!
        </p>
        <div className="bg-blue-100 border-2 border-blue-300 rounded-lg p-4 mb-6">
          <p className="text-blue-900 font-medium">
            🔍 코난: "기상 관측 데이터에 빈 부분이 있어... 이걸 어떻게 채울지가 중요해. 잘못 추정하면 분석 결과가 왜곡될 수 있거든!"
          </p>
        </div>

        {/* 학습 목표 */}
        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 mb-6">
          <h3 className="font-semibold text-yellow-900 mb-2">📚 학습 목표</h3>
          <ul className="text-yellow-800 space-y-1 text-sm">
            <li>• 결측치의 발생 원인과 유형을 이해한다</li>
            <li>• 결측치를 탐지하고 그 영향을 분석할 수 있다</li>
            <li>• 다양한 결측치 처리 방법의 장단점을 비교한다</li>
            <li>• 상황에 맞는 적절한 처리 방법을 선택할 수 있다</li>
          </ul>
        </div>

        {/* 결측치 설명 */}
        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 mb-6">
          <h3 className="font-semibold text-yellow-900 mb-2 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            결측치란?
          </h3>
          <p className="text-yellow-800 mb-2">
            데이터가 비어있거나 누락된 경우를 말합니다. 센서 고장, 응답 거부, 데이터 입력 실수 등으로 발생합니다.
          </p>
          <p className="text-yellow-700 text-sm">
            예: 설문조사에서 일부 질문에 답하지 않은 경우, 측정 장비 오류로 데이터가 기록되지 않은 경우
          </p>
        </div>

        {/* 통계 정보 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
            <p className="text-sm text-blue-800">전체 데이터</p>
            <p className="text-3xl font-bold text-blue-900">{totalCount}개</p>
          </div>
          <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-yellow-600" />
              <p className="text-sm text-yellow-800">결측치</p>
            </div>
            <p className="text-3xl font-bold text-yellow-900">{initialData.filter(d => d.isMissing).length}개</p>
            <p className="text-xs text-yellow-700">({missingPercentage}%)</p>
          </div>
          <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <p className="text-sm text-green-800">처리 후 데이터</p>
            </div>
            <p className="text-3xl font-bold text-green-900">{data.length}개</p>
          </div>
        </div>

        {/* 시각화 비교 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">처리 전</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#8884d8">
                  {chartData.map((entry, index) => (
                    <Bar key={`bar-${index}`} dataKey="count" fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">처리 후</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={afterChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#8884d8">
                  {afterChartData.map((entry, index) => (
                    <Bar key={`bar-${index}`} dataKey="count" fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 결측치 처리 방법 */}
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4 text-yellow-900">
            결측치 처리 방법 선택
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            <button
              onClick={() => handleMissing('none')}
              className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                handlingMethod === 'none'
                  ? 'bg-yellow-600 text-white'
                  : 'bg-white text-yellow-800 hover:bg-yellow-100'
              }`}
            >
              처리 안함
            </button>
            <button
              onClick={() => handleMissing('remove')}
              className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                handlingMethod === 'remove'
                  ? 'bg-yellow-600 text-white'
                  : 'bg-white text-yellow-800 hover:bg-yellow-100'
              }`}
            >
              행 삭제
            </button>
            <button
              onClick={() => handleMissing('mean')}
              className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                handlingMethod === 'mean'
                  ? 'bg-yellow-600 text-white'
                  : 'bg-white text-yellow-800 hover:bg-yellow-100'
              }`}
            >
              평균값 대체
            </button>
            <button
              onClick={() => handleMissing('median')}
              className={`px-4 py-3 rounded-lg font-medium transition-colors ${
                handlingMethod === 'median'
                  ? 'bg-yellow-600 text-white'
                  : 'bg-white text-yellow-800 hover:bg-yellow-100'
              }`}
            >
              중앙값 대체
            </button>
          </div>
          
          <div className="bg-white rounded-lg p-4">
            <p className="text-sm text-gray-700 mb-2">
              <strong>선택한 방법:</strong> 
              {handlingMethod === 'none' && ' 결측치를 그대로 유지합니다.'}
              {handlingMethod === 'remove' && ' 결측치가 있는 행을 삭제합니다. (데이터 손실 주의!)'}
              {handlingMethod === 'mean' && ' 결측치를 해당 열의 평균값으로 대체합니다.'}
              {handlingMethod === 'median' && ' 결측치를 해당 열의 중앙값으로 대체합니다.'}
            </p>
            {handlingMethod !== 'none' && (
              <div className="flex items-start gap-2 mt-2 text-xs text-gray-600">
                <span>💡</span>
                <div>
                  {handlingMethod === 'remove' && '장점: 간단함 / 단점: 데이터 손실, 샘플 크기 감소'}
                  {handlingMethod === 'mean' && '장점: 데이터 유지, 통계적 특성 보존 / 단점: 분산 감소, 이상치 영향'}
                  {handlingMethod === 'median' && '장점: 이상치에 강건함 / 단점: 평균과 달라질 수 있음'}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 데이터 테이블 */}
        <div className="bg-gray-50 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">데이터 테이블</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-200">
                <tr>
                  <th className="px-4 py-2 text-left">ID</th>
                  <th className="px-4 py-2 text-left">이름</th>
                  <th className="px-4 py-2 text-left">나이</th>
                  <th className="px-4 py-2 text-left">점수</th>
                  <th className="px-4 py-2 text-left">도시</th>
                  <th className="px-4 py-2 text-left">상태</th>
                </tr>
              </thead>
              <tbody>
                {data.map((row) => {
                  const hasScoreMissing = initialData.find(d => d.id === row.id)?.score === null;
                  const hasCityMissing = initialData.find(d => d.id === row.id)?.city === null;
                  
                  return (
                    <tr key={row.id} className={`border-b ${row.isMissing ? 'bg-yellow-100' : 'bg-white'}`}>
                      <td className="px-4 py-2">{row.id}</td>
                      <td className="px-4 py-2">{row.name}</td>
                      <td className="px-4 py-2">{row.age}</td>
                      <td className={`px-4 py-2 font-semibold ${hasScoreMissing && handlingMethod !== 'none' && handlingMethod !== 'remove' ? 'bg-green-100' : ''}`}>
                        {row.score === null ? (
                          <span className="text-yellow-700">결측치</span>
                        ) : (
                          <span>{row.score}</span>
                        )}
                      </td>
                      <td className={`px-4 py-2 ${hasCityMissing && handlingMethod !== 'none' && handlingMethod !== 'remove' ? 'bg-green-100' : ''}`}>
                        {row.city === null ? (
                          <span className="text-yellow-700">결측치</span>
                        ) : (
                          row.city
                        )}
                      </td>
                      <td className="px-4 py-2">
                        {row.isMissing ? (
                          <span className="px-2 py-1 bg-yellow-200 text-yellow-800 rounded text-xs">
                            결측치 있음
                          </span>
                        ) : (
                          <span className="px-2 py-1 bg-green-200 text-green-800 rounded text-xs">
                            정상
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <button
          onClick={resetData}
          className="w-full bg-gray-600 text-white py-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors mb-6"
        >
          초기 데이터로 리셋
        </button>

        {/* 학습 가이드 */}
        <div className="bg-indigo-50 rounded-lg p-6">
          <h4 className="font-semibold text-indigo-900 mb-3">💡 결측치 처리 가이드</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-indigo-800 text-sm">
            <div>
              <p className="font-semibold mb-2">처리 방법 선택 기준</p>
              <ul className="space-y-1">
                <li>• 결측치 비율이 높으면 ({'>'}30%) 삭제보다 대체 고려</li>
                <li>• 수치형 데이터: 평균/중앙값 대체</li>
                <li>• 범주형 데이터: 최빈값 또는 별도 카테고리</li>
                <li>• 시계열 데이터: 보간법 사용</li>
              </ul>
            </div>
            <div>
              <p className="font-semibold mb-2">주의사항</p>
              <ul className="space-y-1">
                <li>• 결측치 발생 원인 파악이 중요</li>
                <li>• 무작위 결측이 아닐 수 있음 (편향 가능성)</li>
                <li>• 처리 방법에 따라 분석 결과가 달라질 수 있음</li>
                <li>• 여러 방법을 시도하고 비교 필요</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
