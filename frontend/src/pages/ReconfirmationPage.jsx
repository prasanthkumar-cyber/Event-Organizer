import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';

const ReconfirmationPage = () => {
  const { registrationId } = useParams();
  const [status, setStatus] = useState('idle'); // idle, loading, success-yes, success-no, error
  const [errorMessage, setErrorMessage] = useState('');

  const handleConfirm = async (isComing) => {
    setStatus('loading');
    setErrorMessage('');
    try {
      await api.post(`/registrations/${registrationId}/reconfirm`, { confirmed: isComing });
      setStatus(isComing ? 'success-yes' : 'success-no');
    } catch (err) {
      setErrorMessage(err.response?.data?.detail || 'Failed to submit response. Please try again.');
      setStatus('error');
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center py-8 px-4">
      <div className="w-full max-w-md bg-white border border-[#E5E5E7] rounded-3xl p-6 sm:p-8 shadow-xl">
        
        <header className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-4 rounded-full bg-[#EBF4FB] text-[#0071E3] mb-4 border border-[#D0E5F5]">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1D1D1F] mb-2 tracking-tight">Attendee RSVP Check</h1>
          <p className="text-[#6E6E73] text-sm font-medium">
            Please reconfirm your attendance so event managers can finalize seating allocations.
          </p>
          <div className="mt-3 inline-block px-3 py-1 bg-[#F5F5F7] rounded-full text-xs font-mono text-[#0071E3] border border-[#E5E5E7]">
            Registration Ticket #{registrationId}
          </div>
        </header>

        {status === 'error' && (
          <div 
            className="mb-6 p-4 rounded-2xl bg-[#FFF2F2] border border-[#FFD0D0] text-[#990000] text-center text-sm font-medium"
            role="alert"
            aria-live="assertive"
          >
            <p className="font-bold">Submission Error</p>
            <p className="mt-1">{errorMessage}</p>
          </div>
        )}

        {status === 'success-yes' && (
          <div 
            className="p-8 rounded-3xl bg-[#EAFAF1] border border-[#B7F0D0] text-center animate-fade-in"
            role="status"
            aria-live="polite"
          >
            <div className="text-6xl mb-4 select-none" aria-hidden="true">🎉</div>
            <h2 className="text-2xl font-bold text-[#0B6623] mb-2">Registration Confirmed!</h2>
            <p className="text-[#1D1D1F] text-sm font-medium">
              We look forward to seeing you at the event. Your seat is secured!
            </p>
          </div>
        )}

        {status === 'success-no' && (
          <div 
            className="p-8 rounded-3xl bg-[#F5F5F7] border border-[#E5E5E7] text-center animate-fade-in"
            role="status"
            aria-live="polite"
          >
            <div className="text-5xl mb-4 text-[#86868B] select-none" aria-hidden="true">👋</div>
            <h2 className="text-xl font-bold text-[#1D1D1F] mb-2">Response Received</h2>
            <p className="text-[#6E6E73] text-sm font-medium">
              Thank you for letting us know. Your slot has been freed to automatically promote a waitlisted attendee.
            </p>
          </div>
        )}

        {(status === 'idle' || status === 'loading' || status === 'error') && (
          <div className="space-y-4" role="group" aria-label="Attendance Decision">
            <button
              onClick={() => handleConfirm(true)}
              disabled={status === 'loading'}
              aria-label="Confirm attendance: Yes, I am still coming"
              className="w-full flex items-center justify-center gap-3 min-h-[64px] bg-[#34C759] hover:bg-[#2DB04F] text-white text-lg font-bold rounded-full shadow-md transition-all transform hover:scale-[1.01] active:scale-[0.98] disabled:opacity-50"
            >
              <span className="text-2xl select-none" aria-hidden="true">✅</span>
              <span>Yes, I'm still coming</span>
            </button>

            <button
              onClick={() => handleConfirm(false)}
              disabled={status === 'loading'}
              aria-label="Decline attendance: I can no longer make it"
              className="w-full flex items-center justify-center gap-3 min-h-[64px] bg-[#F5F5F7] hover:bg-[#E8E8ED] border border-[#E5E5E7] text-[#1D1D1F] text-lg font-semibold rounded-full transition-all transform hover:scale-[1.01] active:scale-[0.98] disabled:opacity-50"
            >
              <span className="text-xl opacity-80 select-none" aria-hidden="true">❌</span>
              <span>I can no longer make it</span>
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default ReconfirmationPage;
