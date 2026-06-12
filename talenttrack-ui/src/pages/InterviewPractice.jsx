import React, { useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Mic, MicOff } from 'lucide-react';
import api from '../services/api';

const InterviewPractice = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { job } = location.state || {};

    const [resumeFile, setResumeFile] = useState(null);
    const [jobDescription, setJobDescription] = useState(job ? job.description : '');
    const [questions, setQuestions] = useState([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answer, setAnswer] = useState('');
    const [feedback, setFeedback] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [isRecording, setIsRecording] = useState(false);
    const recognitionRef = useRef(null);

    const toggleRecording = () => {
        if (isRecording) {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
            setIsRecording(false);
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert('Speech Recognition API is not supported in this browser.');
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
            setIsRecording(true);
        };

        recognition.onresult = (event) => {
            let currentTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    setAnswer((prev) => prev + (prev ? ' ' : '') + transcript);
                } else {
                    currentTranscript += transcript;
                }
            }
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error', event.error);
            setIsRecording(false);
        };

        recognition.onend = () => {
            setIsRecording(false);
        };

        recognitionRef.current = recognition;
        recognition.start();
    };

    const handleStartInterview = async () => {
        setLoading(true);
        setError('');
        try {
            const formData = new FormData();
            if (job) {
                formData.append('jobId', job.id);
            } else {
                formData.append('jobDescription', jobDescription);
            }
            if (resumeFile) {
                formData.append('resume', resumeFile);
            }

            const response = await api.post('/interviews/generate', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            if (!response.data || response.data.length === 0) {
                setError('AI failed to generate questions. Please ensure your resume and job description are detailed.');
            } else {
                setQuestions(response.data);
            }
        } catch (err) {
            console.error("Interview generation error:", err);
            let msg = 'Failed to generate interview questions. Please try again.';

            if (err.response) {
                if (typeof err.response.data === 'string' && err.response.data.trim().length > 0) {
                    msg = err.response.data;
                } else if (err.response.data && err.response.data.message) {
                    msg = err.response.data.message;
                } else if (err.response.data && err.response.data.error) {
                    msg = err.response.data.error;
                }
            }
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    const calculateScoreColor = (score) => {
        if (score >= 8) return 'text-green-600';
        if (score >= 5) return 'text-yellow-600';
        return 'text-red-600';
    };

    const handleSubmitAnswer = async () => {
        setLoading(true);
        try {
            const response = await api.post('/interviews/evaluate', {
                question: questions[currentQuestionIndex],
                answer: answer
            });
            setFeedback(response.data);
        } catch (err) {
            setError('Failed to evaluate answer.');
        } finally {
            setLoading(false);
        }
    };

    const handleNextQuestion = () => {
        setFeedback(null);
        setAnswer('');
        setCurrentQuestionIndex(prev => prev + 1);
    };

    if (questions.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
                <div className="sm:mx-auto sm:w-full sm:max-w-md">
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        AI Mock Interview
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        Generate custom interview questions based on your resume and the job description.
                    </p>
                </div>

                <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                    <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
                        <div className="space-y-6">
                            {!job && (
                                <div>
                                    <label htmlFor="jobDesc" className="block text-sm font-medium text-gray-700">
                                        Job Description
                                    </label>
                                    <div className="mt-1">
                                        <textarea
                                            id="jobDesc"
                                            name="jobDesc"
                                            rows="4"
                                            className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                            value={jobDescription}
                                            onChange={(e) => setJobDescription(e.target.value)}
                                        />
                                    </div>
                                </div>
                            )}

                            <div>
                                <label htmlFor="resume" className="block text-sm font-medium text-gray-700">
                                    Upload Resume (PDF)
                                </label>
                                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                                    <div className="space-y-1 text-center">
                                        <svg
                                            className="mx-auto h-12 w-12 text-gray-400"
                                            stroke="currentColor"
                                            fill="none"
                                            viewBox="0 0 48 48"
                                            aria-hidden="true"
                                        >
                                            <path
                                                d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                                                strokeWidth={2}
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                        <div className="flex text-sm text-gray-600">
                                            <label
                                                htmlFor="resume-upload"
                                                className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500"
                                            >
                                                <span>Upload a file</span>
                                                <input
                                                    id="resume-upload"
                                                    name="resume"
                                                    type="file"
                                                    accept=".pdf"
                                                    className="sr-only"
                                                    onChange={(e) => setResumeFile(e.target.files[0])}
                                                />
                                            </label>
                                            <p className="pl-1">or drag and drop</p>
                                        </div>
                                        <p className="text-xs text-gray-500">PDF up to 10MB</p>
                                        {resumeFile && (
                                            <p className="text-sm text-green-600 font-bold mt-2">
                                                Selected: {resumeFile.name}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <button
                                    onClick={handleStartInterview}
                                    disabled={loading || !resumeFile || (!job && !jobDescription)}
                                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400"
                                >
                                    {loading ? 'Generating...' : 'Start Interview'}
                                </button>
                            </div>
                            {error && <div className="rounded-md bg-red-50 p-4">
                                <div className="flex">
                                    <div className="ml-3">
                                        <h3 className="text-sm font-medium text-red-800">Error</h3>
                                        <div className="mt-2 text-sm text-red-700">
                                            <p>{error}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (currentQuestionIndex >= questions.length) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
                <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
                    <h2 className="text-3xl font-extrabold text-gray-900">Interview Complete!</h2>
                    <p className="mt-4 text-gray-600">Great job practicing. Review your feedback to improve.</p>
                    <button
                        onClick={() => setQuestions([])}
                        className="mt-6 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
                    >
                        Start New Interview
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto">
                <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                    <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
                        <div>
                            <h3 className="text-lg leading-6 font-medium text-gray-900">
                                Question {currentQuestionIndex + 1} of {questions.length}
                            </h3>
                            <p className="mt-1 max-w-2xl text-sm text-gray-500">
                                Answer the question below to get AI feedback.
                            </p>
                        </div>
                    </div>
                    <div className="border-t border-gray-200 px-4 py-5 sm:p-6">
                        <h4 className="text-xl font-medium text-gray-900 mb-4">
                            {questions[currentQuestionIndex]}
                        </h4>

                        {!feedback ? (
                            <div className="space-y-4">
                                <div className="relative">
                                    <textarea
                                        rows="6"
                                        className="shadow-sm block w-full focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm border border-gray-300 rounded-md p-2 pb-12 text-gray-900"
                                        placeholder="Type your answer here or click the microphone to speak..."
                                        value={answer}
                                        onChange={(e) => setAnswer(e.target.value)}
                                    />
                                    <button
                                        type="button"
                                        onClick={toggleRecording}
                                        title={isRecording ? "Stop Recording" : "Start Recording"}
                                        className={`absolute bottom-3 right-3 p-2.5 rounded-full transition-all flex items-center gap-2 ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-indigo-100 text-indigo-600 hover:bg-indigo-200'}`}
                                    >
                                        {isRecording ? <><MicOff className="w-5 h-5" /> <span className="text-xs font-bold pr-1">Recording...</span></> : <Mic className="w-5 h-5" />}
                                    </button>
                                </div>
                                <button
                                    onClick={handleSubmitAnswer}
                                    disabled={loading || !answer.trim()}
                                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400"
                                >
                                    {loading ? 'Evaluating...' : 'Submit Answer'}
                                </button>
                            </div>
                        ) : (
                            <div className="bg-gray-50 rounded-md p-4 space-y-4">
                                <div>
                                    <h5 className="text-sm font-medium text-gray-500">Your Answer:</h5>
                                    <p className="mt-1 text-sm text-gray-900">{answer}</p>
                                </div>

                                <div className="border-t border-gray-200 pt-4">
                                    <div className="flex items-center">
                                        <h5 className="text-sm font-medium text-gray-500">AI Feedback:</h5>
                                        <span className={`ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 ${calculateScoreColor(feedback.score)}`}>
                                            Score: {feedback.score}/10
                                        </span>
                                    </div>
                                    <p className="mt-2 text-sm text-gray-700">{feedback.feedback}</p>
                                </div>

                                <div className="pt-4 flex justify-end">
                                    <button
                                        onClick={handleNextQuestion}
                                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                    >
                                        Next Question
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InterviewPractice;
