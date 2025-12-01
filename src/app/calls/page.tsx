"use client";

import { useState, useEffect } from "react";
import { Phone, Search, Filter, Calendar, Clock, User, FileText } from "lucide-react";
import { Call } from "@/lib/types";
import { getCalls } from "@/lib/storage";

export default function CallsPage() {
  const [calls, setCalls] = useState<Call[]>([]);
  const [filteredCalls, setFilteredCalls] = useState<Call[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selectedCall, setSelectedCall] = useState<Call | null>(null);

  useEffect(() => {
    loadCalls();
  }, []);

  useEffect(() => {
    let filtered = calls;

    // Filter by search term
    if (searchTerm.trim() !== "") {
      filtered = filtered.filter(
        (call) =>
          call.contactName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          call.contactPhone.includes(searchTerm)
      );
    }

    // Filter by status
    if (filterStatus !== "all") {
      filtered = filtered.filter((call) => call.status === filterStatus);
    }

    setFilteredCalls(filtered);
  }, [searchTerm, filterStatus, calls]);

  const loadCalls = () => {
    const loadedCalls = getCalls();
    setCalls(loadedCalls);
    setFilteredCalls(loadedCalls);
  };

  const formatDuration = (seconds?: number): string => {
    if (!seconds) return "N/A";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}m ${secs}s`;
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: Call['status']): string => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 border-green-300';
      case 'missed': return 'bg-red-100 text-red-800 border-red-300';
      case 'no-answer': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'busy': return 'bg-orange-100 text-orange-800 border-orange-300';
      default: return 'bg-blue-100 text-blue-800 border-blue-300';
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

  const getOutcomeLabel = (outcome?: Call['outcome']): string => {
    if (!outcome) return 'N/A';
    switch (outcome) {
      case 'success': return 'Sucesso';
      case 'callback': return 'Retornar';
      case 'not-interested': return 'Sem Interesse';
      case 'wrong-number': return 'Número Errado';
      default: return outcome;
    }
  };

  const getOutcomeColor = (outcome?: Call['outcome']): string => {
    if (!outcome) return 'text-gray-600';
    switch (outcome) {
      case 'success': return 'text-green-600';
      case 'callback': return 'text-yellow-600';
      case 'not-interested': return 'text-gray-600';
      case 'wrong-number': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Histórico de Chamadas</h1>
          <p className="text-gray-600">Visualize e gerencie todas as suas chamadas</p>
        </div>

        {/* Filters Bar */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0 md:space-x-4">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Buscar por nome ou telefone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Status Filter */}
            <div className="flex items-center space-x-3">
              <Filter className="w-5 h-5 text-gray-400" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="all">Todas</option>
                <option value="completed">Concluídas</option>
                <option value="missed">Perdidas</option>
                <option value="no-answer">Sem Resposta</option>
                <option value="busy">Ocupado</option>
              </select>
            </div>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4 border-l-4 border-blue-600">
            <p className="text-sm text-gray-600 mb-1">Total</p>
            <p className="text-2xl font-bold text-gray-900">{calls.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4 border-l-4 border-green-600">
            <p className="text-sm text-gray-600 mb-1">Concluídas</p>
            <p className="text-2xl font-bold text-gray-900">
              {calls.filter(c => c.status === 'completed').length}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-4 border-l-4 border-red-600">
            <p className="text-sm text-gray-600 mb-1">Perdidas</p>
            <p className="text-2xl font-bold text-gray-900">
              {calls.filter(c => c.status === 'missed').length}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-4 border-l-4 border-yellow-600">
            <p className="text-sm text-gray-600 mb-1">Sem Resposta</p>
            <p className="text-2xl font-bold text-gray-900">
              {calls.filter(c => c.status === 'no-answer').length}
            </p>
          </div>
        </div>

        {/* Calls List */}
        {filteredCalls.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <Phone className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {searchTerm || filterStatus !== "all"
                ? "Nenhuma chamada encontrada"
                : "Nenhuma chamada registrada"}
            </h3>
            <p className="text-gray-600">
              {searchTerm || filterStatus !== "all"
                ? "Tente ajustar os filtros de busca"
                : "As chamadas realizadas aparecerão aqui"}
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Contato</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Telefone</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Data/Hora</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Duração</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Resultado</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredCalls.map((call) => (
                    <tr key={call.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <div className="bg-blue-100 p-2 rounded-full">
                            <User className="w-4 h-4 text-blue-600" />
                          </div>
                          <span className="font-medium text-gray-900">{call.contactName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-mono text-gray-700">{call.contactPhone}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2 text-gray-600">
                          <Calendar className="w-4 h-4" />
                          <span className="text-sm">{formatDate(call.startTime)}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2 text-gray-600">
                          <Clock className="w-4 h-4" />
                          <span className="text-sm font-medium">{formatDuration(call.duration)}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(call.status)}`}>
                          {getStatusLabel(call.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-sm font-medium ${getOutcomeColor(call.outcome)}`}>
                          {getOutcomeLabel(call.outcome)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => setSelectedCall(call)}
                          className="flex items-center space-x-2 px-3 py-2 bg-blue-100 hover:bg-blue-200 text-blue-600 rounded-lg transition-colors text-sm font-medium"
                        >
                          <FileText className="w-4 h-4" />
                          <span>Detalhes</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Call Details Modal */}
        {selectedCall && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Detalhes da Chamada</h2>
                <button
                  onClick={() => setSelectedCall(null)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <span className="text-2xl text-gray-500">&times;</span>
                </button>
              </div>

              <div className="space-y-6">
                {/* Contact Info */}
                <div className="bg-blue-50 rounded-lg p-6">
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="bg-blue-600 p-4 rounded-full">
                      <User className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{selectedCall.contactName}</h3>
                      <p className="text-gray-600 font-mono">{selectedCall.contactPhone}</p>
                    </div>
                  </div>
                </div>

                {/* Call Details */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Status</p>
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(selectedCall.status)}`}>
                      {getStatusLabel(selectedCall.status)}
                    </span>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Resultado</p>
                    <p className={`text-lg font-semibold ${getOutcomeColor(selectedCall.outcome)}`}>
                      {getOutcomeLabel(selectedCall.outcome)}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Data/Hora</p>
                    <p className="text-sm font-medium text-gray-900">{formatDate(selectedCall.startTime)}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Duração</p>
                    <p className="text-lg font-semibold text-gray-900">{formatDuration(selectedCall.duration)}</p>
                  </div>
                </div>

                {/* Notes */}
                {selectedCall.notes && (
                  <div className="bg-yellow-50 rounded-lg p-6 border-l-4 border-yellow-400">
                    <h4 className="font-semibold text-gray-900 mb-2 flex items-center space-x-2">
                      <FileText className="w-5 h-5 text-yellow-600" />
                      <span>Anotações</span>
                    </h4>
                    <p className="text-gray-700 whitespace-pre-wrap">{selectedCall.notes}</p>
                  </div>
                )}

                {/* Close Button */}
                <button
                  onClick={() => setSelectedCall(null)}
                  className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg transition-all font-medium"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
