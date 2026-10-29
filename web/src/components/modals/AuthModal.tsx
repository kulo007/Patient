'use client';

import React, { useState } from 'react';
import { Dialog } from '@/src/components/ui/Dialog';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { AuthService, AuthUser } from '@/src/services/auth.service';
import { ApiClient } from '@/src/lib/api-client';
import { ShieldCheck, LogOut, KeyRound, Smartphone } from 'lucide-react';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ open, onClose, onSuccess }) => {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => (open ? AuthService.getCurrentUser() : null));
  const [hasToken, setHasToken] = useState<boolean>(() => (open ? Boolean(ApiClient.getToken()) : false));
  const [step, setStep] = useState<'phone' | 'otp' | 'token'>('phone');
  const [phone, setPhone] = useState('+919876543210');
  const [otp, setOtp] = useState('123456');
  const [manualToken, setManualToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await AuthService.requestOtp(phone);
      setInfoMessage(res.message);
      setStep('otp');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to request OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await AuthService.verifyOtp(phone, otp);
      setCurrentUser(res.user);
      setHasToken(true);
      setInfoMessage('Authentication successful');
      if (onSuccess) onSuccess();
      setTimeout(onClose, 800);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid verification code');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveManualToken = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualToken.trim()) {
      setError('Token cannot be empty');
      return;
    }
    ApiClient.setToken(manualToken.trim());
    setHasToken(true);
    setInfoMessage('API Bearer token applied');
    if (onSuccess) onSuccess();
    setTimeout(onClose, 800);
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      await AuthService.logout();
      setCurrentUser(null);
      setHasToken(false);
      setStep('phone');
      setInfoMessage('Signed out');
      if (onSuccess) onSuccess();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} title="Hospital Admin Authentication">
      <div className="space-y-4">
        {error && (
          <div className="bg-[#FEF2F2] border border-[#FCA5A5] text-[#DC2626] text-xs p-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {infoMessage && (
          <div className="bg-[#ECFDF5] border border-[#6EE7B7] text-[#059669] text-xs p-3 rounded-lg mb-4">
            {infoMessage}
          </div>
        )}

        {hasToken ? (
          <div className="space-y-4 py-2">
            <div className="flex items-center gap-3 bg-[#F5F7F6] p-3 rounded-xl border border-[#E3E8E5]">
              <div className="w-10 h-10 rounded-full bg-[#ECFDF5] text-[#059669] flex items-center justify-center font-bold">
                <ShieldCheck size={20} />
              </div>
              <div>
                <div className="text-sm font-bold text-[#0B0F17]">
                  {currentUser?.fullName || 'Hospital Administrator'}
                </div>
                <div className="text-xs text-[#5B6670]">
                  {currentUser?.phoneNumber || 'Bearer Session Active'}
                </div>
              </div>
            </div>

            <p className="text-xs text-[#5B6670]">
              Your session is active. Protected clinical routes and privileged audits are accessible.
            </p>

            <Button
              variant="danger"
              className="w-full"
              onClick={handleLogout}
              disabled={loading}
            >
              <LogOut size={16} className="mr-1 inline-block" />
              Sign out session
            </Button>
          </div>
        ) : step === 'phone' ? (
          <form onSubmit={handleRequestOtp} className="space-y-4 py-1">
            <p className="text-xs text-[#5B6670]">
              Sign in using your registered mobile number for two-factor verification.
            </p>
            <Input
              label="Mobile Number"
              placeholder="+919876543210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                onClick={() => setStep('token')}
                className="text-xs text-[#059669] hover:underline flex items-center gap-1"
              >
                <KeyRound size={13} />
                Enter Token Directly
              </button>
              <Button type="submit" variant="primary" disabled={loading}>
                {loading ? 'Sending OTP...' : 'Send OTP'}
              </Button>
            </div>
          </form>
        ) : step === 'otp' ? (
          <form onSubmit={handleVerifyOtp} className="space-y-4 py-1">
            <p className="text-xs text-[#5B6670]">
              Enter the 6-digit verification code sent to <span className="font-semibold">{phone}</span>.
            </p>
            <Input
              label="Verification Code (OTP)"
              placeholder="123456"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              maxLength={6}
              required
            />
            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                onClick={() => setStep('phone')}
                className="text-xs text-[#5B6670] hover:text-[#0B0F17]"
              >
                Change Number
              </button>
              <Button type="submit" variant="primary" disabled={loading}>
                {loading ? 'Verifying...' : 'Verify & Sign In'}
              </Button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSaveManualToken} className="space-y-4 py-1">
            <p className="text-xs text-[#5B6670]">
              Paste an existing JWT Access Token to attach directly to API headers.
            </p>
            <Input
              label="JWT Bearer Token"
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
              value={manualToken}
              onChange={(e) => setManualToken(e.target.value)}
              required
            />
            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                onClick={() => setStep('phone')}
                className="text-xs text-[#059669] hover:underline flex items-center gap-1"
              >
                <Smartphone size={13} />
                Use Phone Number
              </button>
              <Button type="submit" variant="primary">
                Apply Token
              </Button>
            </div>
          </form>
        )}

        <div className="flex justify-end pt-2 border-t border-[#E3E8E5]">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
