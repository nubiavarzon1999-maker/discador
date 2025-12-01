"use client";

import { useState, useEffect } from "react";
import { Users, Plus, Search, Phone, Trash2, Edit, Upload, Download } from "lucide-react";
import { Contact } from "@/lib/types";
import { getContacts, saveContact, deleteContact, generateId } from "@/lib/storage";
import DialerWidget from "@/components/custom/dialer-widget";

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [filteredContacts, setFilteredContacts] = useState<Contact[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    company: "",
    notes: "",
  });

  useEffect(() => {
    loadContacts();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredContacts(contacts);
    } else {
      const filtered = contacts.filter(
        (contact) =>
          contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          contact.phone.includes(searchTerm) ||
          (contact.company && contact.company.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      setFilteredContacts(filtered);
    }
  }, [searchTerm, contacts]);

  const loadContacts = () => {
    const loadedContacts = getContacts();
    setContacts(loadedContacts);
    setFilteredContacts(loadedContacts);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const contact: Contact = {
      id: editingContact?.id || generateId(),
      name: formData.name,
      phone: formData.phone,
      email: formData.email || undefined,
      company: formData.company || undefined,
      notes: formData.notes || undefined,
      createdAt: editingContact?.createdAt || new Date().toISOString(),
    };

    saveContact(contact);
    loadContacts();
    resetForm();
  };

  const resetForm = () => {
    setFormData({ name: "", phone: "", email: "", company: "", notes: "" });
    setShowAddModal(false);
    setEditingContact(null);
  };

  const handleEdit = (contact: Contact) => {
    setEditingContact(contact);
    setFormData({
      name: contact.name,
      phone: contact.phone,
      email: contact.email || "",
      company: contact.company || "",
      notes: contact.notes || "",
    });
    setShowAddModal(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Tem certeza que deseja excluir este contato?")) {
      deleteContact(id);
      loadContacts();
    }
  };

  const handleCall = (contact: Contact) => {
    setSelectedContact(contact);
  };

  const exportContacts = () => {
    // Criar CSV
    const headers = ["Nome", "Telefone", "Email", "Empresa", "Observações"];
    const csvRows = [headers.join(",")];

    contacts.forEach((contact) => {
      const row = [
        `"${contact.name}"`,
        `"${contact.phone}"`,
        `"${contact.email || ""}"`,
        `"${contact.company || ""}"`,
        `"${contact.notes || ""}"`
      ];
      csvRows.push(row.join(","));
    });

    const csvContent = csvRows.join("\n");
    const dataBlob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `contatos-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const importContacts = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const csvContent = event.target?.result as string;
        const lines = csvContent.split("\n");
        
        // Pular cabeçalho
        const dataLines = lines.slice(1);
        
        let importedCount = 0;
        dataLines.forEach((line) => {
          if (line.trim() === "") return;
          
          // Parse CSV considerando campos entre aspas
          const regex = /(".*?"|[^",\s]+)(?=\s*,|\s*$)/g;
          const matches = line.match(regex);
          
          if (!matches || matches.length < 2) return;
          
          const [name, phone, email, company, notes] = matches.map(field => 
            field.replace(/^"|"$/g, "").trim()
          );
          
          if (name && phone) {
            const contact: Contact = {
              id: generateId(),
              name,
              phone,
              email: email || undefined,
              company: company || undefined,
              notes: notes || undefined,
              createdAt: new Date().toISOString(),
            };
            saveContact(contact);
            importedCount++;
          }
        });
        
        loadContacts();
        alert(`${importedCount} contato(s) importado(s) com sucesso!`);
      } catch (error) {
        alert("Erro ao importar contatos. Verifique o formato do arquivo CSV.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Gerenciamento de Contatos</h1>
          <p className="text-gray-600">Adicione e gerencie seus contatos para discagem</p>
        </div>

        {/* Actions Bar */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Buscar contatos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            {/* Actions */}
            <div className="flex space-x-3">
              <label className="flex items-center space-x-2 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors cursor-pointer font-medium">
                <Upload className="w-5 h-5" />
                <span>Importar CSV</span>
                <input
                  type="file"
                  accept=".csv"
                  onChange={importContacts}
                  className="hidden"
                />
              </label>
              <button
                onClick={exportContacts}
                className="flex items-center space-x-2 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors font-medium"
              >
                <Download className="w-5 h-5" />
                <span>Exportar CSV</span>
              </button>
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white rounded-lg transition-all font-medium shadow-lg"
              >
                <Plus className="w-5 h-5" />
                <span>Novo Contato</span>
              </button>
            </div>
          </div>
        </div>

        {/* Contacts List */}
        {filteredContacts.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {searchTerm ? "Nenhum contato encontrado" : "Nenhum contato cadastrado"}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchTerm
                ? "Tente buscar com outros termos"
                : "Comece adicionando seu primeiro contato ou importe uma lista CSV"}
            </p>
            {!searchTerm && (
              <button
                onClick={() => setShowAddModal(true)}
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:from-purple-700 hover:to-purple-800 transition-all font-medium"
              >
                Adicionar Primeiro Contato
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredContacts.map((contact) => (
              <div
                key={contact.id}
                className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow border-l-4 border-purple-600"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="bg-purple-100 p-3 rounded-full">
                      <Users className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{contact.name}</h3>
                      {contact.company && (
                        <p className="text-sm text-gray-600">{contact.company}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <p className="text-gray-700 flex items-center space-x-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span className="font-mono">{contact.phone}</span>
                  </p>
                  {contact.email && (
                    <p className="text-sm text-gray-600">{contact.email}</p>
                  )}
                  {contact.notes && (
                    <p className="text-sm text-gray-600 line-clamp-2">{contact.notes}</p>
                  )}
                </div>

                <div className="flex space-x-2">
                  <button
                    onClick={() => handleCall(contact)}
                    className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-lg transition-all font-medium"
                  >
                    <Phone className="w-4 h-4" />
                    <span>Ligar</span>
                  </button>
                  <button
                    onClick={() => handleEdit(contact)}
                    className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-600 rounded-lg transition-colors"
                  >
                    <Edit className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleDelete(contact.id)}
                    className="p-2 bg-red-100 hover:bg-red-200 text-red-600 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add/Edit Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                {editingContact ? "Editar Contato" : "Novo Contato"}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nome *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Nome completo"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Telefone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="(00) 00000-0000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    E-mail
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="email@exemplo.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Empresa
                  </label>
                  <input
                    type="text"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Nome da empresa"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Observações
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                    rows={3}
                    placeholder="Notas adicionais..."
                  />
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors font-medium"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white rounded-lg transition-all font-medium"
                  >
                    {editingContact ? "Salvar" : "Adicionar"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Dialer Widget */}
        <DialerWidget
          contact={selectedContact || undefined}
          onCallEnd={() => {
            setSelectedContact(null);
            loadContacts();
          }}
        />
      </div>
    </div>
  );
}
