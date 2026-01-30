'use client';

import { useState } from 'react';
import { CheckCircle, XCircle } from 'lucide-react';

interface DataItem {
  id: number;
  content: string;
  structuredType: 'structured' | 'unstructured';
  dataType: 'categorical' | 'numerical' | 'n/a';
}

export default function TypesActivity() {
  const [currentStep, setCurrentStep] = useState<'structured' | 'datatype'>('structured');
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [feedback, setFeedback] = useState<{ [key: number]: boolean | null }>({});

  const dataItems: DataItem[] = [
    { id: 1, content: '📊 용의자들의 키와 몸무게 기록표', structuredType: 'structured', dataType: 'numerical' },
    { id: 2, content: '🎥 범행 현장 CCTV 영상', structuredType: 'unstructured', dataType: 'n/a' },
    { id: 3, content: '📝 목격자 진술 녹취록 (텍스트)', structuredType: 'unstructured', dataType: 'n/a' },
    { id: 4, content: '🌡️ 범행 시각의 현장 온도 측정값', structuredType: 'structured', dataType: 'numerical' },
    { id: 5, content: '👤 용의자 성별 기록 (남/여)', structuredType: 'structured', dataType: 'categorical' },
    { id: 6, content: '📸 범행 현장 증거 사진', structuredType: 'unstructured', dataType: 'n/a' },
    { id: 7, content: '🔪 범행 도구 종류 (흉기/독극물/둔기)', structuredType: 'structured', dataType: 'categorical' },
    { id: 8, content: '🎵 범행 현장 주변 소음 녹음 파일', structuredType: 'unstructured', dataType: 'n/a' },
  ];

  const handleAnswer = (itemId: number, userAnswer: string, correctAnswer: string) => {
    const isCorrect = userAnswer === correctAnswer;
    setFeedback({ ...feedback, [itemId]: isCorrect });
    setScore({
      correct: score.correct + (isCorrect ? 1 : 0),
      total: score.total + 1,
    });
  };

  const resetActivity = () => {
    setCurrentStep('structured');
    setScore({ correct: 0, total: 0 });
    setFeedback({});
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">
          🕵️ 코난의 증거물 분류 수사
        </h1>
        <p className="text-gray-600 mb-6">
          사건 현장에서 수집한 다양한 증거들을 정형/비정형으로 구분하고, 범주형/수치형으로 분류해서 체계적으로 정리해봅시다!
        </p>

        <div className="bg-red-100 border-2 border-red-300 rounded-lg p-4 mb-6">
          <p className="text-red-900 font-medium">
            🔍 코난: "증거물의 종류를 정확히 분류해야 효율적인 수사가 가능해! 데이터 유형에 따라 분석 방법이 달라지거든."
          </p>
        </div>

        {/* 학습 목표 */}
        <div className="bg-green-50 border-l-4 border-green-500 p-4 mb-6">
          <h3 className="font-semibold text-green-900 mb-2">📚 학습 목표</h3>
          <ul className="text-green-800 space-y-1 text-sm">
            <li>• 정형 데이터와 비정형 데이터의 특징을 구분한다</li>
            <li>• 범주형 데이터와 수치형 데이터를 분류할 수 있다</li>
            <li>• 데이터 유형에 따른 적절한 분석 방법을 이해한다</li>
            <li>• 실제 상황에서 데이터 유형을 판단할 수 있다</li>
          </ul>
        </div>

        <div className="flex gap-3 mb-6">
          <button
            onClick={() => setCurrentStep('structured')}
            className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
              currentStep === 'structured'
                ? 'bg-green-600 text-white'
                : 'bg-gray-200 text-gray-700'
            }`}
          >
            1단계: 정형/비정형
          </button>
          <button
            onClick={() => setCurrentStep('datatype')}
            className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
              currentStep === 'datatype'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-200 text-gray-700'
            }`}
          >
            2단계: 범주형/수치형
          </button>
        </div>

        <div className="bg-blue-50 rounded-lg p-4 mb-6 border-2 border-blue-300">
          <h3 className="font-semibold text-blue-900 mb-2">📚 코난의 증거물 분류 가이드</h3>
          {currentStep === 'structured' ? (
            <div className="text-blue-800">
              <p className="mb-2">
                <strong>🗂️ 정형 증거:</strong> 표 형태로 정리 가능한 체계적 증거 (용의자 명단, 수치 기록)
              </p>
              <p>
                <strong>📦 비정형 증거:</strong> 정해진 형식이 없는 증거 (영상, 사진, 녹음, 텍스트)
              </p>
            </div>
          ) : (
            <div className="text-blue-800">
              <p className="mb-2">
                <strong>🏷️ 범주형:</strong> 종류/그룹을 나타내는 증거 (성별, 범행 도구 종류, 현장 위치)
              </p>
              <p>
                <strong>📏 수치형:</strong> 숫자로 측정/계산 가능한 증거 (키, 몸무게, 온도, 시간)
              </p>
            </div>
          )}
        </div>

        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-800">
              🔎 {currentStep === 'structured' ? '증거 형태 분류 (정형 vs 비정형)' : '증거 유형 분류 (범주형 vs 수치형)'}
            </h3>
            <div className="text-lg font-semibold text-blue-700 bg-blue-100 px-4 py-2 rounded-lg">
              정답: {score.correct} / {score.total}
            </div>
          </div>

          <div className="space-y-4">
            {dataItems.map((item) => {
              const answered = feedback[item.id] !== undefined;
              const isCorrect = feedback[item.id];

              if (currentStep === 'structured') {
                return (
                  <div
                    key={item.id}
                    className={`p-4 rounded-lg border-2 ${
                      answered
                        ? isCorrect
                          ? 'border-green-500 bg-green-50'
                          : 'border-red-500 bg-red-50'
                        : 'border-gray-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 flex-1">
                        {answered && (
                          isCorrect ? (
                            <CheckCircle className="w-6 h-6 text-green-600" />
                          ) : (
                            <XCircle className="w-6 h-6 text-red-600" />
                          )
                        )}
                        <span className="text-lg">{item.content}</span>
                      </div>
                      {!answered && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleAnswer(item.id, 'structured', item.structuredType)}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                          >
                            정형
                          </button>
                          <button
                            onClick={() => handleAnswer(item.id, 'unstructured', item.structuredType)}
                            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                          >
                            비정형
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              } else {
                // 정형 데이터만 분류
                if (item.structuredType === 'structured') {
                  return (
                    <div
                      key={item.id}
                      className={`p-4 rounded-lg border-2 ${
                        answered
                          ? isCorrect
                            ? 'border-green-500 bg-green-50'
                            : 'border-red-500 bg-red-50'
                          : 'border-gray-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 flex-1">
                          {answered && (
                            isCorrect ? (
                              <CheckCircle className="w-6 h-6 text-green-600" />
                            ) : (
                              <XCircle className="w-6 h-6 text-red-600" />
                            )
                          )}
                          <span className="text-lg">{item.content}</span>
                        </div>
                        {!answered && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleAnswer(item.id, 'categorical', item.dataType)}
                              className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
                            >
                              범주형
                            </button>
                            <button
                              onClick={() => handleAnswer(item.id, 'numerical', item.dataType)}
                              className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
                            >
                              수치형
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                }
                return null;
              }
            })}
          </div>
        </div>

        <button
          onClick={resetActivity}
          className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors shadow-lg"
        >
          🔄 수사 다시 시작하기
        </button>

        <div className="mt-6 bg-indigo-50 rounded-lg p-5 border-2 border-indigo-300">
          <h4 className="font-semibold text-indigo-900 mb-3">💡 코난의 수사 노트</h4>
          <ul className="text-indigo-800 space-y-2">
            <li>• <strong>🗂️ 정형 증거:</strong> 데이터베이스나 표로 쉽게 정리, 통계 분석에 적합</li>
            <li>• <strong>📦 비정형 증거:</strong> AI와 특수 분석 기술 필요, 숨겨진 정보 많음</li>
            <li>• <strong>🏷️ 범주형 증거:</strong> 용의자 그룹화, 패턴 찾기에 유용</li>
            <li>• <strong>📏 수치형 증거:</strong> 평균, 범위 계산으로 용의자 좁히기 가능</li>
          </ul>
          <div className="mt-3 bg-white rounded-lg p-3 border border-indigo-300">
            <p className="text-indigo-900 font-medium italic">
              "증거의 종류를 제대로 파악하는 것이 사건 해결의 첫걸음이야!" - 코난
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
