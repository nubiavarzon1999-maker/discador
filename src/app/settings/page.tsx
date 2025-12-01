"use client";

import { useState, useEffect } from "react";
import { Settings, Save, Key, Phone, Server, AlertCircle, CheckCircle } from "lucide-react";
import { DialerCredentials } from "@/lib/types";
import { getCredentials, saveCredentials, clearCredentials } from "@/lib/storage";

export default function SettingsPage() {
  const [credentials, setCredentials] = useState<DialerCredentials>({
    provider: 'twilio',
    accountSid: '',
    authToken: '',
    phoneNumber: '',
    apiUrl: '',
    username: '',
    password: '',
    extension: '',
  });

  const [saved, setSaved] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const loadedCredentials = getCredentials();
    if (loadedCredentials) {
      setCredentials(loadedCredentials);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveCredentials(credentials);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleClear = () => {
    if (confirm("Tem certeza que deseja limpar todas as credenciais?")) {
      clearCredentials();
      setCredentials({
        provider: 'twilio',
        accountSid: '',
        authToken: '',
        phoneNumber: '',
        apiUrl: '',
        username: '',
        password: '',
        extension: '',
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Configurações do Discador</h1>
          <p className="text-gray-600">Configure suas credenciais de discagem</p>
        </div>

        {/* Success Message */}
        {saved && (
          <div className="mb-6 bg-green-50 border-l-4 border-green-500 rounded-lg p-4 flex items-center space-x-3">
            <CheckCircle className="w-6 h-6 text-green-600" />
            <p className="text-green-800 font-medium">Credenciais salvas com sucesso!</p>
          </div>
        )}

        {/* Info Alert */}
        <div className="mb-6 bg-blue-50 border-l-4 border-blue-500 rounded-lg p-6">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold text-blue-900 mb-2">Informações Importantes</h3>
              <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                <li>Configure suas credenciais de acordo com o provedor escolhido</li>
                <li>As credenciais são armazenadas localmente no seu navegador</li>
                <li>Para integração real, você precisará de uma conta ativa no provedor</li>
                <li>Suporte para: Twilio, 3CX, Asterisk ou API customizada</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Settings Form */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Provider Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
                <Server className="w-4 h-4" />
                <span>Provedor de Telefonia</span>
              </label>
              <select
                value={credentials.provider}
                onChange={(e) => setCredentials({ ...credentials, provider: e.target.value as any })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
              >
                <option value="twilio">Twilio</option>
                <option value="3cx">3CX</option>
                <option value="asterisk">Asterisk</option>
                <option value="custom">API Customizada</option>
              </select>
            </div>

            {/* Twilio Fields */}
            {credentials.provider === 'twilio' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Account SID
                  </label>
                  <input
                    type="text"
                    value={credentials.accountSid}
                    onChange={(e) => setCredentials({ ...credentials, accountSid: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Auth Token
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={credentials.authToken}
                      onChange={(e) => setCredentials({ ...credentials, authToken: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="••••••••••••••••••••••••••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                      {showPassword ? "Ocultar" : "Mostrar"}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
                    <Phone className="w-4 h-4" />
                    <span>Número de Telefone Twilio</span>
                  </label>
                  <input
                    type="tel"
                    value={credentials.phoneNumber}
                    onChange={(e) => setCredentials({ ...credentials, phoneNumber: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="+5511999999999"
                  />
                </div>
              </>
            )}

            {/* 3CX Fields */}
            {credentials.provider === '3cx' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    URL da API 3CX
                  </label>
                  <input
                    type="url"
                    value={credentials.apiUrl}
                    onChange={(e) => setCredentials({ ...credentials, apiUrl: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="https://seu-servidor.3cx.com.br:5001"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Usuário
                  </label>
                  <input
                    type="text"
                    value={credentials.username}
                    onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="seu-usuario"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Senha
                  </label>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={credentials.password}
                    onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="••••••••"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ramal (Extension)
                  </label>
                  <input
                    type="text"
                    value={credentials.extension}
                    onChange={(e) => setCredentials({ ...credentials, extension: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="1000"
                  />
                </div>
              </>
            )}

            {/* Asterisk Fields */}
            {credentials.provider === 'asterisk' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    URL do Servidor Asterisk
                  </label>
                  <input
                    type="url"
                    value={credentials.apiUrl}
                    onChange={(e) => setCredentials({ ...credentials, apiUrl: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="https://seu-servidor-asterisk.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Usuário
                  </label>
                  <input
                    type="text"
                    value={credentials.username}
                    onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="admin"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Senha
                  </label>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={credentials.password}
                    onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="••••••••"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ramal
                  </label>
                  <input
                    type="text"
                    value={credentials.extension}
                    onChange={(e) => setCredentials({ ...credentials, extension: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="100"
                  />
                </div>
              </>
            )}

            {/* Custom API Fields */}
            {credentials.provider === 'custom' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    URL da API
                  </label>
                  <input
                    type="url"
                    value={credentials.apiUrl}
                    onChange={(e) => setCredentials({ ...credentials, apiUrl: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="https://sua-api.com/dialer"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Chave de API
                  </label>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={credentials.authToken}
                    onChange={(e) => setCredentials({ ...credentials, authToken: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="sua-chave-de-api"
                  />
                </div>
              </>
            )}

            {/* Action Buttons */}
            <div className="flex space-x-4 pt-6 border-t">
              <button
                type="submit"
                className="flex-1 flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-lg transition-all font-medium shadow-lg"
              >
                <Save className="w-5 h-5" />
                <span>Salvar Configurações</span>
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="px-6 py-3 bg-red-100 hover:bg-red-200 text-red-600 rounded-lg transition-colors font-medium"
              >
                Limpar
              </button>
            </div>
          </form>
        </div>

        {/* Integration Guide */}
        <div className="mt-8 bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
            <Key className="w-6 h-6 text-green-600" />
            <span>Guia de Integração</span>
          </h2>

          <div className="space-y-6">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Twilio</h3>
              <p className="text-sm text-gray-600 mb-2">
                1. Crie uma conta em <a href="https://www.twilio.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">twilio.com</a>
              </p>
              <p className="text-sm text-gray-600 mb-2">
                2. Obtenha seu Account SID e Auth Token no Console
              </p>
              <p className="text-sm text-gray-600">
                3. Compre um número de telefone Twilio para realizar chamadas
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">3CX</h3>
              <p className="text-sm text-gray-600 mb-2">
                1. Acesse seu servidor 3CX
              </p>
              <p className="text-sm text-gray-600 mb-2">
                2. Configure um usuário com permissões de API
              </p>
              <p className="text-sm text-gray-600">
                3. Use a URL da API e suas credenciais de ramal
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Asterisk</h3>
              <p className="text-sm text-gray-600 mb-2">
                1. Configure o Asterisk Manager Interface (AMI)
              </p>
              <p className="text-sm text-gray-600 mb-2">
                2. Crie um usuário com permissões de discagem
              </p>
              <p className="text-sm text-gray-600">
                3. Use a URL do servidor e credenciais do AMI
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
