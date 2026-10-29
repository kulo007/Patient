import { useState, useEffect } from 'react';
import { emergencyApi } from '@/api/emergency.api';
import { EmergencyContactInfo, EmergencyTicket } from '../mocks/emergency.mock';
import { externalIntegrations } from '../services/externalIntegrations';

export const useEmergency = () => {
  const [directory, setDirectory] = useState<EmergencyContactInfo[]>([]);
  const [activeTicket, setActiveTicket] = useState<EmergencyTicket | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    emergencyApi
      .getEmergencyDirectory()
      .then((res) => {
        setDirectory(res.data);
        setIsLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Failed to load emergency directory');
        setIsLoading(false);
      });
  }, []);

  const triggerSos = async (lat = 13.0604, lng = 80.2496) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await emergencyApi.triggerSosDispatch(lat, lng);
      setActiveTicket(res.data);
      return res.data;
    } catch (err: any) {
      const msg = err.message || 'Failed to trigger SOS dispatch';
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const callContact = (phone: string) => {
    return externalIntegrations.makePhoneCall(phone);
  };

  const navigateToHospital = (lat: number, lng: number, name: string) => {
    return externalIntegrations.openMapsNavigation(lat, lng, name);
  };

  return {
    directory,
    activeTicket,
    isLoading,
    error,
    triggerSos,
    callContact,
    navigateToHospital,
  };
};
