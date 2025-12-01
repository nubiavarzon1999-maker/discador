"use client";

import { useEffect, useState } from "react";
import { Phone, Users, TrendingUp, Clock, PhoneCall, PhoneMissed, BarChart3 } from "lucide-react";
import { getStats, getCalls, getContacts } from "@/lib/storage";
import { DialerStats, Call, Contact } from "@/lib/types";
import Link from "next/link";

export default function Dashboard() {
  const [stats, setStats] = useState<DialerStats>({
    totalCalls: 0,
    completedCalls: 0,
    missedCalls: 0,
    averageDuration: 0,
    totalContacts: 0,
    activeCampaigns: 0,
  });
  const [recentCalls, setRecentCalls] = useState<Call[]>([]);
  const [recentContacts, setRecentContacts] = useState<Contact[]>([]);

  useEffect(() => {
    // Carregar estatísticas
    const loadedStats = getStats();
    setStats(loadedStats);

    // Carregar chamadas recentes
    const calls = getCalls().slice(0, 5);
    setRecentCalls(calls);

    // Carregar contatos recentes
    const contacts = getContacts().slice(0, 5);
    setRecentContacts(contacts);
  }, []);

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}m ${secs}s`;
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: Call['status']): string => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'missed': return 'bg-red-100 text-red-800';
      case 'no-answer': return 'bg-yellow-100 text-yellow-800';
      case 'busy': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: Call['status']): string => {
    switch (status) {
      case 'completed': return 'Concluída';
      case 'missed': return 'Perdida';
      case 'no-answer': return 'Sem Resposta';
      case 'busy': return 'Ocupado';
      default: return 'Em Andamento';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">Visão geral do seu sistema de discagem</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Calls */}
          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-600 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Total de Chamadas</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalCalls}</p>
              </div>
              <div className="bg-blue-100 p-4 rounded-full">
                <Phone className="w-8 h-8 text-blue-600" />
              </div>
            </div>
          </div>

          {/* Completed Calls */}
          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-600 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Chamadas Concluídas</p>
                <p className="text-3xl font-bold text-gray-900">{stats.completedCalls}</p>
              </div>
              <div className="bg-green-100 p-4 rounded-full">
                <PhoneCall className="w-8 h-8 text-green-600" />
              </div>
            </div>
          </div>

          {/* Total Contacts */}
          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-600 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Total de Contatos</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalContacts}</p>
              </div>
              <div className="bg-purple-100 p-4 rounded-full">
                <Users className="w-8 h-8 text-purple-600" />
              </div>
            </div>
          </div>

          {/* Average Duration */}
          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-orange-600 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Duração Média</p>
                <p className="text-3xl font-bold text-gray-900">{formatDuration(stats.averageDuration)}</p>
              </div>
              <div className="bg-orange-100 p-4 rounded-full">
                <Clock className="w-8 h-8 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Calls */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 flex items-center space-x-2">
                <BarChart3 className="w-6 h-6 text-blue-600" />
                <span>Chamadas Recentes</span>
              </h2>
              <Link
                href="/calls"
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Ver todas
              </Link>
            </div>

            {recentCalls.length === 0 ? (
              <div className="text-center py-12">
                <PhoneMissed className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Nenhuma chamada registrada ainda</p>
                <Link
                  href="/contacts"
                  className="inline-block mt-4 text-blue-600 hover:text-blue-700 font-medium"
                >
                  Adicionar contatos para começar
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentCalls.map((call) => (
                  <div
                    key={call.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="bg-blue-100 p-2 rounded-full">
                        <Phone className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{call.contactName}</p>
                        <p className="text-sm text-gray-600">{call.contactPhone}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(call.status)}`}>
                        {getStatusLabel(call.status)}
                      </span>
                      <p className="text-xs text-gray-500 mt-1">{formatDate(call.startTime)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Contacts */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 flex items-center space-x-2">
                <Users className="w-6 h-6 text-purple-600" />
                <span>Contatos Recentes</span>
              </h2>
              <Link
                href="/contacts"
                className="text-sm text-purple-600 hover:text-purple-700 font-medium"
              >
                Ver todos
              </Link>
            </div>

            {recentContacts.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Nenhum contato cadastrado ainda</p>
                <Link
                  href="/contacts"
                  className="inline-block mt-4 px-6 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all font-medium"
                >
                  Adicionar Primeiro Contato
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentContacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="bg-purple-100 p-2 rounded-full">
                        <Users className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{contact.name}</p>
                        <p className="text-sm text-gray-600">{contact.phone}</p>
                      </div>
                    </div>
                    <Link
                      href="/contacts"
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm font-medium"
                    >
                      Ligar
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl shadow-lg p-8 text-white">
          <h2 className="text-2xl font-bold mb-4">Ações Rápidas</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              href="/contacts"
              className="bg-white/10 backdrop-blur-sm hover:bg-white/20 p-6 rounded-lg transition-all text-center"
            >
              <Users className="w-8 h-8 mx-auto mb-3" />
              <p className="font-semibold">Gerenciar Contatos</p>
            </Link>
            <Link
              href="/calls"
              className="bg-white/10 backdrop-blur-sm hover:bg-white/20 p-6 rounded-lg transition-all text-center"
            >
              <Phone className="w-8 h-8 mx-auto mb-3" />
              <p className="font-semibold">Ver Histórico</p>
            </Link>
            <Link
              href="/settings"
              className="bg-white/10 backdrop-blur-sm hover:bg-white/20 p-6 rounded-lg transition-all text-center"
            >
              <TrendingUp className="w-8 h-8 mx-auto mb-3" />
              <p className="font-semibold">Configurações</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
