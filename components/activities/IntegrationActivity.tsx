'use client';

import { useState } from 'react';

interface Student {
  id: number;
  name: string;
  [key: string]: string | number;
}

export default function IntegrationActivity() {
  const [selectedKeys, setSelectedKeys] = useState<string[]>(['id']);
  const [mergeType, setMergeType] = useState<'inner' | 'left' | 'outer'>('inner');

  const scoreData: Student[] = [
    { id: 1, name: '철수', math: 85, english: 72 },
    { id: 2, name: '영희', math: 92, english: 88 },
    { id: 3, name: '민수', math: 78, english: 95 },
    { id: 4, name: '지영', math: 88, english: 80 },
  ];

  const locationData: Student[] = [
    { id: 1, name: '철수', place: '도서관', hours: 5 },
    { id: 2, name: '영희', place: '카페', hours: 3 },
    { id: 3, name: '민수', place: '집', hours: 6 },
    { id: 5, name: '동욱', place: '독서실', hours: 4 },
  ];

  const activityData: Student[] = [
    { id: 1, name: '철수', club: '과학부', attendance: 12 },
    { id: 2, name: '영희', club: '음악부', attendance: 15 },
    { id: 4, name: '지영', club: '미술부', attendance: 10 },
    { id: 5, name: '동욱', club: '운동부', attendance: 8 },
  ];

  const datasets = [
    { key: 'score', name: '📝 성적 데이터', data: scoreData },
    { key: 'location', name: '📍 공부 장소 데이터', data: locationData },
    { key: 'activity', name: '🎯 동아리 활동 데이터', data: activityData },
  ];

  const [selectedDatasets, setSelectedDatasets] = useState<string[]>(['score', 'location']);

  const toggleDataset = (key: string) => {
    if (selectedDatasets.includes(key)) {
      if (selectedDatasets.length > 1) {
        setSelectedDatasets(selectedDatasets.filter(k => k !== key));
      }
    } else {
      setSelectedDatasets([...selectedDatasets, key]);
    }
  };

  const mergeData = () => {
    const selected = datasets.filter(d => selectedDatasets.includes(d.key));
    if (selected.length === 0) return [];
    if (selected.length === 1) return selected[0].data;

    let result = selected[0].data;
    
    for (let i = 1; i < selected.length; i++) {
      const nextData = selected[i].data;
      const merged: Student[] = [];

      if (mergeType === 'inner') {
        // 내부 조인: 모든 데이터셋에 존재하는 학생만
        result.forEach(row1 => {
          const row2 = nextData.find(r => 
            selectedKeys.every(key => r[key] === row1[key])
          );
          if (row2) {
            merged.push({ ...row1, ...row2 });
          }
        });
      } else if (mergeType === 'left') {
        // 왼쪽 조인: 첫 번째 데이터셋 기준
        result.forEach(row1 => {
          const row2 = nextData.find(r => 
            selectedKeys.every(key => r[key] === row1[key])
          );
          merged.push({ ...row1, ...(row2 || {}) });
        });
      } else {
        // 외부 조인: 모든 학생 포함
        const allIds = new Set([
          ...result.map(r => r.id),
          ...nextData.map(r => r.id)
        ]);
        allIds.forEach(id => {
          const row1 = result.find(r => r.id === id);
          const row2 = nextData.find(r => r.id === id);
          merged.push({ ...(row1 || {}), ...(row2 || {}), id } as Student);
        });
      }
      result = merged;
    }
    return result;
  };

  const mergedData = mergeData();

  const getAllColumns = () => {
    const cols = new Set<string>();
    selectedDatasets.forEach(key => {
      const dataset = datasets.find(d => d.key === key);
      if (dataset) {
        dataset.data.forEach(row => {
          Object.keys(row).forEach(col => cols.add(col));
        });
      }
    });
    return Array.from(cols);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">
          🕵️ 코난의 데이터 통합 수사
        </h1>
        <p className="text-gray-600 mb-6">
          여러 곳에서 수집한 증거(데이터)를 하나로 합쳐서 완전한 그림을 완성해봅시다!
        </p>
        <div className="bg-teal-100 border-2 border-teal-300 rounded-lg p-4 mb-6">
          <p className="text-teal-900 font-medium">
            🔍 코난: "성적 데이터, 공부 장소 데이터, 동아리 활동 데이터... 각각 따로 있으면 연관성을 알 수 없어. 학생 ID를 기준으로 합쳐야 해!"
          </p>
        </div>

        {/* 학습 목표 */}
        <div className="bg-teal-50 border-l-4 border-teal-500 p-4 mb-6">
          <h3 className="font-semibold text-teal-900 mb-2">📚 학습 목표</h3>
          <ul className="text-teal-800 space-y-1 text-sm">
            <li>• 데이터 통합(Merge)의 필요성과 개념을 이해한다</li>
            <li>• Inner Join, Left Join, Outer Join의 차이를 비교한다</li>
            <li>• 공통 속성(Key)을 기준으로 데이터를 병합할 수 있다</li>
            <li>• 통합된 데이터로 새로운 인사이트를 발견한다</li>
          </ul>
        </div>

        {/* 데이터셋 선택 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            📊 통합할 데이터셋 선택 (2개 이상)
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {datasets.map(dataset => (
              <button
                key={dataset.key}
                onClick={() => toggleDataset(dataset.key)}
                className={`p-4 rounded-lg border-2 text-left transition-all ${
                  selectedDatasets.includes(dataset.key)
                    ? 'border-teal-500 bg-teal-50 shadow-lg'
                    : 'border-gray-300 bg-white hover:border-teal-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="font-bold text-lg">{dataset.name}</div>
                  {selectedDatasets.includes(dataset.key) && (
                    <span className="text-teal-600 text-2xl">✓</span>
                  )}
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  {dataset.data.length}명의 학생 데이터
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 통합 방법 선택 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            🔗 통합 방법 (Join Type) 선택
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button
              onClick={() => setMergeType('inner')}
              className={`px-4 py-3 rounded-lg font-semibold transition-colors ${
                mergeType === 'inner'
                  ? 'bg-teal-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              내부 조인 (Inner)
            </button>
            <button
              onClick={() => setMergeType('left')}
              className={`px-4 py-3 rounded-lg font-semibold transition-colors ${
                mergeType === 'left'
                  ? 'bg-teal-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              왼쪽 조인 (Left)
            </button>
            <button
              onClick={() => setMergeType('outer')}
              className={`px-4 py-3 rounded-lg font-semibold transition-colors ${
                mergeType === 'outer'
                  ? 'bg-teal-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              외부 조인 (Outer)
            </button>
          </div>
        </div>

        {/* 설명 */}
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
          <h4 className="font-semibold text-blue-900 mb-2">
            📋 {mergeType === 'inner' ? '내부 조인 (Inner Join)' : mergeType === 'left' ? '왼쪽 조인 (Left Join)' : '외부 조인 (Outer Join)'}
          </h4>
          <div className="text-blue-800 text-sm">
            {mergeType === 'inner' && (
              <>
                <p className="mb-2">
                  <strong>설명:</strong> 선택한 모든 데이터셋에 공통으로 존재하는 학생만 포함
                </p>
                <p>
                  <strong>예시:</strong> 성적과 공부장소 데이터 모두에 있는 학생만 (철수, 영희, 민수)
                </p>
              </>
            )}
            {mergeType === 'left' && (
              <>
                <p className="mb-2">
                  <strong>설명:</strong> 첫 번째 선택한 데이터셋의 모든 학생 포함, 나머지는 있으면 추가
                </p>
                <p>
                  <strong>예시:</strong> 성적 데이터의 모든 학생 포함, 공부장소는 있는 경우만
                </p>
              </>
            )}
            {mergeType === 'outer' && (
              <>
                <p className="mb-2">
                  <strong>설명:</strong> 모든 데이터셋의 모든 학생 포함, 없는 부분은 빈값
                </p>
                <p>
                  <strong>예시:</strong> 철수, 영희, 민수, 지영, 동욱 모두 포함
                </p>
              </>
            )}
          </div>
        </div>

        {/* 원본 데이터 표시 */}
        <div className="mb-6">
          <h3 className="text-xl font-semibold mb-4">📋 원본 데이터</h3>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {datasets.map(dataset => (
              <div
                key={dataset.key}
                className={`bg-gray-50 rounded-lg p-4 border-2 ${
                  selectedDatasets.includes(dataset.key)
                    ? 'border-teal-500'
                    : 'border-gray-300 opacity-50'
                }`}
              >
                <h4 className="font-semibold mb-3">{dataset.name}</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b-2 border-gray-300">
                        {Object.keys(dataset.data[0]).map(col => (
                          <th key={col} className="p-1 text-left">{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {dataset.data.map((row, idx) => (
                        <tr key={idx} className="border-b border-gray-200">
                          {Object.keys(dataset.data[0]).map(col => (
                            <td key={col} className="p-1">{row[col]}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 통합된 데이터 */}
        <div className="bg-teal-50 rounded-lg p-6 border-2 border-teal-500 mb-6">
          <h3 className="text-xl font-semibold mb-4">
            ✨ 통합된 데이터 ({mergedData.length}명)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm bg-white rounded">
              <thead>
                <tr className="border-b-2 border-teal-300 bg-teal-100">
                  {getAllColumns().map(col => (
                    <th key={col} className="p-2 text-left">{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {mergedData.map((row, idx) => (
                  <tr key={idx} className="border-b border-gray-200 hover:bg-teal-50">
                    {getAllColumns().map(col => (
                      <td key={col} className="p-2">
                        {row[col] !== undefined ? row[col] : (
                          <span className="text-red-500 italic">없음</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 분석 결과 */}
        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 mb-6">
          <h4 className="font-semibold text-yellow-900 mb-2">🔍 데이터 통합 분석</h4>
          <div className="text-yellow-800 text-sm space-y-2">
            <p>• 선택한 데이터셋: {selectedDatasets.length}개</p>
            <p>• 통합 방법: {mergeType === 'inner' ? '내부 조인' : mergeType === 'left' ? '왼쪽 조인' : '외부 조인'}</p>
            <p>• 통합 결과: {mergedData.length}명의 학생 데이터</p>
            <p>• 총 속성 수: {getAllColumns().length}개</p>
          </div>
        </div>

        {/* 핵심 정리 */}
        <div className="bg-indigo-50 rounded-lg p-6 border-2 border-indigo-300">
          <h4 className="font-semibold text-indigo-900 mb-3">💡 코난의 데이터 통합 정리 노트</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-indigo-800 text-sm">
            <div>
              <p className="mb-2"><strong>🔑 공통 키(Key):</strong></p>
              <ul className="list-disc list-inside space-y-1">
                <li>ID나 이름처럼 공통 속성 필요</li>
                <li>이 기준으로 데이터를 연결</li>
                <li>키가 일치하지 않으면 연결 불가</li>
              </ul>
            </div>
            <div>
              <p className="mb-2"><strong>📊 통합 방법 선택:</strong></p>
              <ul className="list-disc list-inside space-y-1">
                <li>Inner: 모두 있는 데이터만 (교집합)</li>
                <li>Left: 첫 번째 데이터 기준</li>
                <li>Outer: 모든 데이터 포함 (합집합)</li>
              </ul>
            </div>
          </div>
          <div className="mt-4 bg-white rounded-lg p-3 border border-indigo-300">
            <p className="text-indigo-900 font-medium italic">
              "여러 곳의 증거를 하나로 모으면 사건의 전체 그림이 보여. 이게 진짜 통합의 힘이야!" - 코난
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
