import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import { ToastType } from '../components/Toast';

const playTTSAnnouncement = (text: string, lang: 'bn-BD' | 'en-US') => {
    if ('speechSynthesis' in window) {
        const getVoicesAndSpeak = () => {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = lang;
            const voices = window.speechSynthesis.getVoices();
            const bnVoice = voices.find(voice => voice.lang === 'bn-BD');
            if (bnVoice) {
                utterance.voice = bnVoice;
            }
            utterance.rate = 0.9;
            utterance.pitch = 1;
            window.speechSynthesis.cancel();
            window.speechSynthesis.speak(utterance);
        };

        if (window.speechSynthesis.getVoices().length === 0) {
            window.speechSynthesis.onvoiceschanged = getVoicesAndSpeak;
        } else {
            getVoicesAndSpeak();
        }
    } else {
        console.warn("Browser does not support Speech Synthesis.");
    }
};

export const usePatientCaller = (showToast: (message: string, type: ToastType) => void) => {
    // FIX: Destructure `t` directly from `useAppContext` as it's not part of the `state` object.
    const { state, updateAppointment, t } = useAppContext();
    const { appointments, patients, announcementSettings, language } = state;

    const [currentlyCalledPatientId, setCurrentlyCalledPatientId] = useState<string | null>(null);
    const [callingState, setCallingState] = useState<{ appointmentId: string; timerId: ReturnType<typeof setTimeout>; callCount: 1 | 2; } | null>(null);
    const [audioToPlay, setAudioToPlay] = useState<string | null>(null);

    // We use a ref to hold a reference to handleCallNextPatient to break the circular dependency
    // between handlePatientNoShow and handleCallNextPatient in useCallback.
    const handleCallNextPatientRef = useRef<(id?: string) => Promise<void>>();

    const handlePatientNoShow = useCallback(async (appointmentId: string, callCount: 1 | 2) => {
        setCallingState(null);
        setCurrentlyCalledPatientId(null);

        if (callCount === 1) {
            showToast(t.patientNoShowFirst, 'warning');
            // FIX: The original call was missing the 'appointmentId' argument. Passing it ensures the same patient is recalled for a second attempt.
            handleCallNextPatientRef.current?.(appointmentId);
        } else {
            showToast(t.patientNoShowSecond, 'error');
            const app = appointments.find(a => a.id === appointmentId);
            if (app) {
                try {
                    await updateAppointment({ ...app, missedTurn: true, callCount: 0 });
                } catch (e) {
                    showToast('Failed to update patient status.', 'error');
                }
            }
        }
    }, [appointments, showToast, t, updateAppointment]);

    const handleCallNextPatient = useCallback(async (specificAppointmentId?: string) => {
        if (callingState) {
            showToast(t.callInProgressWarning(appointments.find(a => a.id === callingState.appointmentId)?.patientName), 'warning');
            return;
        }

        const todayStr = new Date().toDateString();
        const queue = appointments
            .filter(a => new Date(a.date).toDateString() === todayStr && a.status === 'Checked-in' && !a.missedTurn)
            .sort((a, b) => (a.serialNumber ?? Infinity) - (b.serialNumber ?? Infinity));

        let nextPatientAppointment = specificAppointmentId ? appointments.find(a => a.id === specificAppointmentId) : queue[0];
        
        if (nextPatientAppointment) {
            const patient = patients.find(p => p.id === nextPatientAppointment!.patientId);
            if (!patient) {
                showToast(t.dataMismatchError, "error");
                return;
            }
            
            const newCallCount = (nextPatientAppointment.callCount === 1 ? 2 : 1) as 1 | 2;
            showToast(t.callingPatient(patient.name, nextPatientAppointment.serialNumber, newCallCount), 'success');
            
            try {
                await updateAppointment({ ...nextPatientAppointment, callCount: newCallCount });
            } catch (error) {
                showToast('Failed to update call count.', 'error');
                return;
            }
            
            setCurrentlyCalledPatientId(nextPatientAppointment.patientId);

            if (nextPatientAppointment.serialNumber && announcementSettings.enableVoice) {
                if ('speechSynthesis' in window) {
                    const template = announcementSettings.callPatientVoiceTemplate || 'সিরিয়াল নাম্বার {{serial_number}}';
                    const announcementText = template
                        .replace('{{serial_number}}', nextPatientAppointment.serialNumber.toLocaleString('bn-BD'))
                        .replace('{{patient_name}}', patient.name);
                    playTTSAnnouncement(announcementText, language === 'bn' ? 'bn-BD' : 'en-US');
                } else if (announcementSettings.callNextVoiceUrl) {
                    setAudioToPlay(announcementSettings.callNextVoiceUrl);
                }
            }

            const timerId = setTimeout(() => handlePatientNoShow(nextPatientAppointment!.id, newCallCount), 180000);
            setCallingState({ appointmentId: nextPatientAppointment.id, timerId, callCount: newCallCount });

        } else {
            showToast(t.noPatientsInQueue, 'error');
        }
    }, [callingState, appointments, patients, updateAppointment, showToast, announcementSettings, language, t, handlePatientNoShow]);

    useEffect(() => {
        handleCallNextPatientRef.current = handleCallNextPatient;
    }, [handleCallNextPatient]);
    
    const stopCall = (appointmentId: string): boolean => {
        if (callingState && callingState.appointmentId === appointmentId) {
            clearTimeout(callingState.timerId);
            setCallingState(null);
            setCurrentlyCalledPatientId(null);
            return true;
        }
        return false;
    };

    const AudioPlayer = audioToPlay ? <audio 
        src={audioToPlay} 
        autoPlay 
        onEnded={() => setAudioToPlay(null)}
        onError={(e) => {
            console.error("Error playing audio:", e);
            setAudioToPlay(null);
        }}
    /> : null;
    
    return { currentlyCalledPatientId, handleCallNextPatient, stopCall, AudioPlayer };
};