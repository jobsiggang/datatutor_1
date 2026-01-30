'use client';

import { useState } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { AlertTriangle, CheckCircle } from 'lucide-react';

interface DataPoint {
  id: number;
  age: number;
  score: number | null;
  isMissing: boolean;
  isOutlier: boolean;
}

export default function CleaningActivity() {
  const initialData: DataPoint[] = [
    { id: 1, age: 20, score: 85, isMissing: false, isOutlier: false },
    { id: 2, age: 22, score: 78, isMissing: false, isOutlier: false },
    { id: 3, age: 21, score: null, isMissing: true, isOutlier: false },
    { id: 4, age: 23, score: 92, isMissing: false, isOutlier: false },
    { id: 5, age: 20, score: 15, isMissing: false, isOutlier: true },
    { id: 6, age: 22, score: 88, isMissing: false, isOutlier: false },
    { id: 7, age: 24, score: null, isMissing: true, isOutlier: false },
    { id: 8, age: 21, score: 95, isMissing: false, isOutlier: false },
    { id: 9, age: 23, score: 82, isMissing: false, isOutlier: false },
    { id: 10, age: 22, score: 200, isMissing: false, isOutlier: true },
  ];

  const [data, setData] = useState<DataPoint[]>(initialData);
  const [showMissing, setShowMissing] = useState(true);
  const [showOutliers, setShowOutliers] = useState(true);
  const [handlingMethod, setHandlingMethod] = useState<string>('none');

  const handleMissing = (method: string) => {
    setHandlingMethod(method);
    let newData = [...initialData];

    if (method === 'remove') {
      newData = newData.filter(d => !d.isMissing);
    } else if (method === 'mean') {
      const validScores = newData.filter(d => !d.isMissing && !d.isOutlier).map(d => d.score as number);
      const mean = validScores.reduce((a, b) => a + b, 0) / validScores.length;
      newData = newData.map(d => d.isMissing ? { ...d, score: Math.round(mean), isMissing: false } : d);
    } else if (method === 'median') {
      const validScores = newData.filter(d => !d.isMissing && !d.isOutlier).map(d => d.score as number).sort((a, b) => a - b);
      const median = validScores[Math.floor(validScores.length / 2)];
      newData = newData.map(d => d.isMissing ? { ...d, score: median, isMissing: false } : d);
    }

    setData(newData);
  };

  const handleOutliers = (remove: boolean) => {
    if (remove) {
      setData(data.filter(d => !d.isOutlier));
    } else {
      setData(initialData.filter(d => !d.isMissing || handlingMethod !== 'remove'));
    }
  };

  const resetData = () => {
    setData(initialData);
    setHandlingMethod('none');
  };

  const chartData = data.filter(d => d.score !== null).map(d => ({
    age: d.age,
    score: d.score,
    isOutlier: d.isOutlier,
  }));

  const missingCount = data.filter(d => d.isMissing).length;
  const outlierCount = data.filter(d => d.isOutlier).length;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">
          데이터 정제: 결측치와 이상치
        </h1>
        <p className="text-gray-600 mb-6">
          결측치와 이상치를 찾아내고, 다양한 방법으로 처리해봅시다.
        </p>

        {/* 통계 정보 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
            <p className="text-sm text-blue-800">전체 데이터</p>
            <p className="text-3xl font-bold text-blue-900">{data.length}</p>
          </div>
          <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
              <p className="text-sm text-yellow-800">결측치</p>
            </div>
            <p className="text-3xl font-bold text-yellow-900">{missingCount}</p>
          </div>
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <p className="text-sm text-red-800">이상치</p>
            </div>
            <p className="text-3xl font-bold text-red-900">{outlierCount}</p>
          </div>
        </div>

        {/* 데이터 시각화 */}
        <div className="bg-gray-50 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">데이터 분포 (산점도)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="age" name="나이" label={{ value: '나이', position: 'insideBottom', offset: -5 }} />
              <YAxis dataKey="score" name="점수" label={{ value: '점수', angle: -90, position: 'insideLeft' }} domain={[0, 'dataMax + 20']} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} />
              <Scatter data={chartData} fill="#8884d8">
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.isOutlier ? '#ef4444' : '#3b82f6'} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
              <span className="text-sm text-gray-700">정상 데이터</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-500 rounded-full"></div>
              <span className="text-sm text-gray-700">이상치</span>
            </div>
          </div>
        </div>

        {/* 결측치 처리 */}
        <div className="bg-yellow-50 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4 text-yellow-900">
            결측치 처리 방법
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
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
          <p className="text-sm text-yellow-800 mt-3">
            {handlingMethod === 'none' && '결측치를 그대로 유지합니다.'}
            {handlingMethod === 'remove' && '결측치가 있는 행을 제거합니다.'}
            {handlingMethod === 'mean' && '결측치를 평균값으로 대체합니다.'}
            {handlingMethod === 'median' && '결측치를 중앙값으로 대체합니다.'}
          </p>
        </div>

        {/* 이상치 처리 */}
        <div className="bg-red-50 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4 text-red-900">
            이상치 처리
          </h3>
          <div className="flex gap-3">
            <button
              onClick={() => handleOutliers(false)}
              className="px-6 py-3 bg-white text-red-800 rounded-lg font-medium hover:bg-red-100"
            >
              이상치 유지
            </button>
            <button
              onClick={() => handleOutliers(true)}
              className="px-6 py-3 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"
            >
              이상치 제거
            </button>
          </div>
          <p className="text-sm text-red-800 mt-3">
            💡 이상치는 평균과 크게 벗어난 값입니다. (점수 15, 200)
          </p>
        </div>

        {/* 데이터 테이블 */}
        <div className="bg-gray-50 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">데이터 테이블</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-200">
                <tr>
                  <th className="px-4 py-2 text-left">ID</th>
                  <th className="px-4 py-2 text-left">나이</th>
                  <th className="px-4 py-2 text-left">점수</th>
                  <th className="px-4 py-2 text-left">상태</th>
                </tr>
              </thead>
              <tbody>
                {data.map((row) => (
                  <tr key={row.id} className={`border-b ${row.isMissing ? 'bg-yellow-100' : row.isOutlier ? 'bg-red-100' : 'bg-white'}`}>
                    <td className="px-4 py-2">{row.id}</td>
                    <td className="px-4 py-2">{row.age}</td>
                    <td className="px-4 py-2 font-semibold">
                      {row.score === null ? '결측치' : row.score}
                    </td>
                    <td className="px-4 py-2">
                      {row.isMissing && (
                        <span className="px-2 py-1 bg-yellow-200 text-yellow-800 rounded text-xs">
                          결측치
                        </span>
                      )}
                      {row.isOutlier && (
                        <span className="px-2 py-1 bg-red-200 text-red-800 rounded text-xs">
                          이상치
                        </span>
                      )}
                      {!row.isMissing && !row.isOutlier && (
                        <span className="px-2 py-1 bg-green-200 text-green-800 rounded text-xs">
                          정상
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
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

        <div className="bg-indigo-50 rounded-lg p-6">
          <h4 className="font-semibold text-indigo-900 mb-3">💡 데이터 정제 가이드</h4>
          <div className="space-y-3 text-indigo-800">
            <div>
              <p className="font-semibold mb-1">결측치란?</p>
              <p className="text-sm">비어있거나 누락된 데이터. 센서 고장, 입력 누락 등으로 발생</p>
            </div>
            <div>
              <p className="font-semibold mb-1">이상치란?</p>
              <p className="text-sm">다른 데이터와 크게 벗어난 값. 측정 오류, 입력 실수 등으로 발생</p>
            </div>
            <div>
              <p className="font-semibold mb-1">왜 처리해야 할까?</p>
              <p className="text-sm">결측치와 이상치는 데이터 분석 결과를 왜곡시킬 수 있어요!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
