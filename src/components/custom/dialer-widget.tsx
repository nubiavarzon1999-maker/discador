"use client";

import { useState, useEffect } from "react";
import { Phone, PhoneOff, Clock, User, X } from "lucide-react";
import { Call, Contact } from "@/lib/types";
import { getCurrentCall, setCurrentCall, saveCall, getContacts } from "@/lib/storage";

interface DialerWidgetProps {
  contact?: Contact;
  onCallEnd?: () => void;
}

export default function DialerWidget({ contact, onCallEnd }: DialerWidgetProps) {
  const [currentCall, setCurrentCallState] = useState<Call | null>(null);
  const [callDuration, setCallDuration] = useState(0);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    const call = getCurrentCall();
    if (call) {
      setCurrentCallState(call);
      setNotes(call.notes || "");
    }
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (currentCall && currentCall.status === 'in-progress') {
      interval = setInterval(() => {
        const start = new Date(currentCall.startTime).getTime();
        const now = Date.now();
        setCallDuration(Math.floor((now - start) / 1000));
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [currentCall]);

  const startCall = (contactToCall: Contact) => {
    const newCall: Call = {
      id: `call-${Date.now()}`,
      contactId: contactToCall.id,
      contactName: contactToCall.name,
      contactPhone: contactToCall.phone,
      startTime: new Date().toISOString(),
      status: 'in-progress',
      notes: "",
    };

    setCurrentCall(newCall);
    setCurrentCallState(newCall);
    setCallDuration(0);
    setNotes("");

    // Simula início da chamada (aqui você integraria com API real)
    console.log("Iniciando chamada para:", contactToCall.phone);
  };

  const endCall = (outcome: Call['outcome']) => {
    if (!currentCall) return;

    const endTime = new Date().toISOString();
    const duration = callDuration;

    const completedCall: Call = {
      ...currentCall,
      endTime,
      duration,
      status: 'completed',
      outcome,
      notes,
    };

    saveCall(completedCall);
    setCurrentCall(null);
    setCurrentCallState(null);
    setCallDuration(0);
    setNotes("");

    // Atualiza lastCalled do contato
    const contacts = getContacts();
    const contactIndex = contacts.findIndex(c => c.id === currentCall.contactId);
    if (contactIndex >= 0) {
      contacts[contactIndex].lastCalled = endTime;
      localStorage.setItem('dialer_contacts', JSON.stringify(contacts));
    }

    if (onCallEnd) onCallEnd();
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Widget de chamada ativa
  if (currentCall) {
    return (
      <div className="fixed bottom-6 right-6 w-96 bg-gradient-to-br from-blue-900 to-blue-800 rounded-2xl shadow-2xl border border-blue-700 overflow-hidden z-50">
        {/* Header */}
        <div className="bg-blue-950/50 px-6 py-4 border-b border-blue-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-green-500 w-3 h-3 rounded-full animate-pulse"></div>
              <span className="text-white font-semibold">Chamada em Andamento</span>
            </div>
            <div className="flex items-center space-x-2 text-white">
              <Clock className="w-4 h-4" />
              <span className="font-mono text-lg">{formatDuration(callDuration)}</span>
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="px-6 py-6 bg-blue-900/30">
          <div className="flex items-center space-x-4">
            <div className="bg-blue-700 p-4 rounded-full">
              <User className="w-8 h-8 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">{currentCall.contactName}</h3>
              <p className="text-blue-200">{currentCall.contactPhone}</p>
            </div>
          </div>
        </div>

        {/* Notes */}
        <div className="px-6 py-4">
          <label className="block text-sm font-medium text-blue-200 mb-2">
            Anotações da Chamada
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Digite suas anotações aqui..."
            className="w-full px-4 py-3 bg-blue-950/50 border border-blue-700 rounded-lg text-white placeholder-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            rows={3}
          />
        </div>

        {/* Actions */}
        <div className="px-6 py-4 bg-blue-950/30 border-t border-blue-700">
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => endCall('success')}
              className="flex items-center justify-center space-x-2 px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors font-medium"
            >
              <Phone className="w-4 h-4" />
              <span>Sucesso</span>
            </button>
            <button
              onClick={() => endCall('callback')}
              className="flex items-center justify-center space-x-2 px-4 py-3 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg transition-colors font-medium"
            >
              <Clock className="w-4 h-4" />
              <span>Retornar</span>
            </button>
            <button
              onClick={() => endCall('not-interested')}
              className="flex items-center justify-center space-x-2 px-4 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors font-medium"
            >
              <X className="w-4 h-4" />
              <span>Sem Interesse</span>
            </button>
            <button
              onClick={() => endCall('wrong-number')}
              className="flex items-center justify-center space-x-2 px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors font-medium"
            >
              <PhoneOff className="w-4 h-4" />
              <span>Encerrar</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Botão de iniciar chamada (quando há contato selecionado)
  if (contact) {
    return (
      <button
        onClick={() => startCall(contact)}
        className="fixed bottom-6 right-6 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white p-6 rounded-full shadow-2xl transition-all duration-300 hover:scale-110 z-50 group"
      >
        <Phone className="w-8 h-8 group-hover:rotate-12 transition-transform" />
      </button>
    );
  }

  return null;
}
