'use client';

import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { CheckCircle, XCircle } from 'lucide-react';

interface Feature {
  name: string;
  importance: number;
  description: string;
}

interface ProblemScenario {
  title: string;
  problem: string;
  target: string;
  features: Feature[];
  correctFeatures: string[];
}

export default function FeatureSelectionActivity() {
  const scenarios: ProblemScenario[] = [
    {
      title: '학생 성적 예측',
      problem: '학생의 시험 성적을 예측하고 싶습니다.',
      target: '시험 점수',
      features: [
        { name: '공부 시간', importance: 0.85, description: '하루 평균 공부한 시간' },
        { name: '출석률', importance: 0.72, description: '수업 출석 비율' },
        { name: '이전 시험 점수', importance: 0.90, description: '지난 시험 성적' },
        { name: '좋아하는 색깔', importance: 0.05, description: '학생이 좋아하는 색' },
        { name: '과제 제출률', importance: 0.68, description: '과제를 제출한 비율' },
        { name: '신발 사이즈', importance: 0.03, description: '학생의 신발 크기' },
      ],
      correctFeatures: ['공부 시간', '출석률', '이전 시험 점수', '과제 제출률'],
    },
    {
      title: '주택 가격 예측',
      problem: '주택의 판매 가격을 예측하고 싶습니다.',
      target: '주택 가격',
      features: [
        { name: '면적', importance: 0.88, description: '주택의 평수' },
        { name: '방 개수', importance: 0.75, description: '침실 수' },
        { name: '위치(역세권)', importance: 0.82, description: '지하철역까지 거리' },
        { name: '집주인 나이', importance: 0.08, description: '현재 집주인의 나이' },
        { name: '건축 연도', importance: 0.70, description: '집이 지어진 연도' },
        { name: '집 번호', importance: 0.02, description: '주소의 번지수' },
      ],
      correctFeatures: ['면적', '방 개수', '위치(역세권)', '건축 연도'],
    },
    {
      title: '고객 이탈 예측',
      problem: '고객이 서비스를 그만둘지 예측하고 싶습니다.',
      target: '이탈 여부',
      features: [
        { name: '사용 빈도', importance: 0.80, description: '월간 서비스 사용 횟수' },
        { name: '고객 만족도', importance: 0.85, description: '고객 만족도 점수' },
        { name: '가입 기간', importance: 0.65, description: '서비스 사용 개월 수' },
        { name: '생년월일', importance: 0.12, description: '고객의 생일' },
        { name: '문의 건수', importance: 0.72, description: '고객센터 문의 횟수' },
        { name: '이메일 길이', importance: 0.05, description: '이메일 주소 글자 수' },
      ],
      correctFeatures: ['사용 빈도', '고객 만족도', '가입 기간', '문의 건수'],
    },
  ];

  const [currentScenario, setCurrentScenario] = useState<number>(0);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const scenario = scenarios[currentScenario];

  const toggleFeature = (featureName: string) => {
    if (submitted) return;
    
    if (selectedFeatures.includes(featureName)) {
      setSelectedFeatures(selectedFeatures.filter(f => f !== featureName));
    } else {
      setSelectedFeatures([...selectedFeatures, featureName]);
    }
  };

  const handleSubmit = () => {
    setSubmitted(true);
  };

  const handleReset = () => {
    setSelectedFeatures([]);
    setSubmitted(false);
    setShowHint(false);
  };

  const handleNextScenario = () => {
    if (currentScenario < scenarios.length - 1) {
      setCurrentScenario(currentScenario + 1);
      handleReset();
    }
  };

  const calculateScore = () => {
    const correct = selectedFeatures.filter(f => 
      scenario.correctFeatures.includes(f)
    ).length;
    const incorrect = selectedFeatures.filter(f => 
      !scenario.correctFeatures.includes(f)
    ).length;
    const missed = scenario.correctFeatures.filter(f => 
      !selectedFeatures.includes(f)
    ).length;
    
    return { correct, incorrect, missed };
  };

  const score = submitted ? calculateScore() : null;

  // 중요도 기준으로 정렬된 특성
  const sortedFeatures = [...scenario.features].sort((a, b) => b.importance - a.importance);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">
          🕵️ 코난의 결정적 단서 찾기
        </h1>
        <p className="text-gray-600 mb-6">
          수많은 증거 중에서 범인을 찾는데 가장 중요한 핵심 증거(특성)를 선택해봅시다!
        </p>
        <div className="bg-teal-100 border-2 border-teal-300 rounded-lg p-4 mb-6">
          <p className="text-teal-900 font-medium">
            🔍 코난: "모든 증거가 중요한 건 아냐. 진짜 결정적인 단서를 찾아내는 게 핵심이지!"
          </p>
        </div>

        {/* 학습 목표 */}
        <div className="bg-teal-50 border-l-4 border-teal-500 p-4 mb-6">
          <h3 className="font-semibold text-teal-900 mb-2">📚 학습 목표</h3>
          <ul className="text-teal-800 space-y-1 text-sm">
            <li>• 특성(Feature)의 개념과 중요성을 이해한다</li>
            <li>• 문제 해결에 필요한 관련 특성을 식별한다</li>
            <li>• 특성 중요도를 평가하고 우선순위를 정한다</li>
            <li>• 머신러닝 모델 성능 향상을 위한 특성 선택을 경험한다</li>
          </ul>
        </div>

        {/* 시나리오 선택 */}
        <div className="flex gap-3 mb-6">
          {scenarios.map((s, idx) => (
            <button
              key={idx}
              onClick={() => {
                setCurrentScenario(idx);
                handleReset();
              }}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                currentScenario === idx
                  ? 'bg-yellow-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              시나리오 {idx + 1}
            </button>
          ))}
        </div>

        {/* 문제 설명 */}
        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-6 mb-6">
          <h2 className="text-xl font-bold text-yellow-900 mb-2">
            {scenario.title}
          </h2>
          <p className="text-yellow-800 mb-3">{scenario.problem}</p>
          <div className="bg-yellow-100 rounded p-3">
            <p className="text-sm text-yellow-900">
              <strong>예측 목표:</strong> {scenario.target}
            </p>
          </div>
        </div>

        {/* 특성 선택 인터페이스 */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">
              예측에 도움이 될 특성을 선택하세요
            </h3>
            <div className="text-sm text-gray-600">
              선택됨: {selectedFeatures.length} / {scenario.correctFeatures.length}개 권장
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            {scenario.features.map((feature) => {
              const isSelected = selectedFeatures.includes(feature.name);
              const isCorrect = scenario.correctFeatures.includes(feature.name);
              const showStatus = submitted;

              return (
                <div
                  key={feature.name}
                  onClick={() => toggleFeature(feature.name)}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    submitted
                      ? isSelected && isCorrect
                        ? 'border-green-500 bg-green-50'
                        : isSelected && !isCorrect
                        ? 'border-red-500 bg-red-50'
                        : !isSelected && isCorrect
                        ? 'border-yellow-500 bg-yellow-50'
                        : 'border-gray-300 bg-white'
                      : isSelected
                      ? 'border-yellow-500 bg-yellow-50'
                      : 'border-gray-300 bg-white hover:border-yellow-300'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold text-gray-800">{feature.name}</h4>
                    {showStatus && isSelected && (
                      isCorrect ? (
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                      )
                    )}
                    {showStatus && !isSelected && isCorrect && (
                      <span className="text-xs text-yellow-600 flex-shrink-0">놓침</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{feature.description}</p>
                  {showHint && (
                    <div className="mt-2 pt-2 border-t border-gray-200">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-600">중요도:</span>
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${
                              feature.importance > 0.7 ? 'bg-green-500' :
                              feature.importance > 0.4 ? 'bg-yellow-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${feature.importance * 100}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold">{(feature.importance * 100).toFixed(0)}%</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex gap-3">
            {!submitted ? (
              <>
                <button
                  onClick={handleSubmit}
                  disabled={selectedFeatures.length === 0}
                  className="flex-1 bg-yellow-600 text-white py-3 rounded-lg font-semibold hover:bg-yellow-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  제출하기
                </button>
                <button
                  onClick={() => setShowHint(!showHint)}
                  className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
                >
                  {showHint ? '힌트 숨기기' : '힌트 보기'}
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={handleReset}
                  className="flex-1 bg-gray-600 text-white py-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors"
                >
                  다시 시도
                </button>
                {currentScenario < scenarios.length - 1 && (
                  <button
                    onClick={handleNextScenario}
                    className="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
                  >
                    다음 시나리오
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* 결과 */}
        {submitted && score && (
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-6 mb-6">
            <h3 className="text-xl font-bold mb-4">결과 분석</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="bg-green-100 rounded-lg p-4 text-center">
                <p className="text-3xl font-bold text-green-700">{score.correct}</p>
                <p className="text-sm text-green-800">정답</p>
              </div>
              <div className="bg-red-100 rounded-lg p-4 text-center">
                <p className="text-3xl font-bold text-red-700">{score.incorrect}</p>
                <p className="text-sm text-red-800">오답 (불필요)</p>
              </div>
              <div className="bg-yellow-100 rounded-lg p-4 text-center">
                <p className="text-3xl font-bold text-yellow-700">{score.missed}</p>
                <p className="text-sm text-yellow-800">놓친 특성</p>
              </div>
            </div>
            
            {score.correct === scenario.correctFeatures.length && score.incorrect === 0 ? (
              <div className="bg-green-100 border-l-4 border-green-500 p-4">
                <p className="text-green-800 font-semibold">
                  🎉 완벽합니다! 모든 중요한 특성을 선택했습니다!
                </p>
              </div>
            ) : (
              <div className="bg-blue-100 border-l-4 border-blue-500 p-4">
                <p className="text-blue-800">
                  {score.incorrect > 0 && `${score.incorrect}개의 불필요한 특성이 포함되었습니다. `}
                  {score.missed > 0 && `${score.missed}개의 중요한 특성을 놓쳤습니다.`}
                </p>
              </div>
            )}
          </div>
        )}

        {/* 특성 중요도 차트 */}
        {submitted && (
          <div className="bg-gray-50 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold mb-4">특성 중요도 분석</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={sortedFeatures} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" domain={[0, 1]} />
                <YAxis type="category" dataKey="name" width={120} />
                <Tooltip />
                <Bar dataKey="importance" name="중요도">
                  {sortedFeatures.map((entry, index) => (
                    <Bar
                      key={`bar-${index}`}
                      dataKey="importance"
                      fill={scenario.correctFeatures.includes(entry.name) ? '#10b981' : '#ef4444'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-500 rounded"></div>
                <span className="text-sm text-gray-700">중요한 특성</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-red-500 rounded"></div>
                <span className="text-sm text-gray-700">불필요한 특성</span>
              </div>
            </div>
          </div>
        )}

        {/* 학습 가이드 */}
        <div className="bg-indigo-50 rounded-lg p-6">
          <h4 className="font-semibold text-indigo-900 mb-3">💡 특성 선택의 중요성</h4>
          <div className="space-y-2 text-indigo-800">
            <p><strong>왜 중요할까?</strong></p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>불필요한 특성은 모델을 복잡하게 만들고 성능을 저하시킴</li>
              <li>중요한 특성만 사용하면 학습 속도가 빨라짐</li>
              <li>과적합(Overfitting)을 방지할 수 있음</li>
              <li>모델의 해석이 쉬워짐</li>
            </ul>
            <p className="mt-3"><strong>좋은 특성이란?</strong></p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>예측 목표와 강한 상관관계가 있는 데이터</li>
              <li>실제 세계에서 의미있고 측정 가능한 값</li>
              <li>노이즈가 적고 신뢰할 수 있는 데이터</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
