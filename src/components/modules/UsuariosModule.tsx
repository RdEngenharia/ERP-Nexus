import React, { useState } from 'react';
import { User, PermissionKey, UserRole } from '../../types';
import { ShieldCheck, UserPlus, Key, CheckCircle2, X, Lock, Users, ShieldAlert } from 'lucide-react';

interface UsuariosModuleProps {
  users: User[];
  currentUser: User;
  onAddUser: (user: User) => void;
  onUpdateUser: (user: User) => void;
  onSwitchUser: (user: User) => void;
}

const ALL_PERMISSIONS: { key: PermissionKey; label: string; desc: string }[] = [
  { key: 'pdv_vendas', label: 'PDV & Vendas', desc: 'Acesso ao caixa rápido e emissão de cupom' },
  { key: 'estoque_gerenciar', label: 'Gestão de Estoque', desc: 'Cadastro de produtos, movimentações e reposição' },
  { key: 'compras_sugestao', label: 'Sugestão de Compras', desc: 'Ver relatórios de reposição automática de estoque' },
  { key: 'financeiro_dre', label: 'Financeiro & DRE', desc: 'Contas a pagar/receber e DRE de margens' },
  { key: 'boletos_emissao', label: 'Boletos & Pix', desc: 'Geração e emissão de cobranças bancárias' },
  { key: 'fiscal_nfce', label: 'Módulo Fiscal', desc: 'Configuração de certificado A1 e emissão SEFAZ' },
  { key: 'fiados_comissoes', label: 'Fiados & Comissões', desc: 'Gestão de crediário e comissão de colaboradores' },
  { key: 'comandas_os', label: 'Comandas & Ordens de Serviço', desc: 'Controle de mesas, comandas e O.S mecânica' },
  { key: 'vitrine_whatsapp', label: 'Vitrine WhatsApp', desc: 'Catálogo digital e recebimento de pedidos online' },
  { key: 'usuarios_permissoes', label: 'Gestão de Usuários', desc: 'Criar usuários e configurar níveis de permissão RBAC' },
  { key: 'dev_logs', label: 'Diagnóstico DEV', desc: 'Acesso aos logs técnicos e botão DEV' },
];

export const UsuariosModule: React.FC<UsuariosModuleProps> = ({
  users,
  currentUser,
  onAddUser,
  onUpdateUser,
  onSwitchUser,
}) => {
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('operador_caixa');
  const [roleLabel, setRoleLabel] = useState('Operador de Caixa');
  const [permissions, setPermissions] = useState<PermissionKey[]>([
    'pdv_vendas',
    'comandas_os',
    'vitrine_whatsapp',
  ]);

  const handleOpenNew = () => {
    setEditingUser(null);
    setName('');
    setEmail('');
    setRole('operador_caixa');
    setRoleLabel('Operador de Caixa');
    setPermissions(['pdv_vendas', 'comandas_os', 'vitrine_whatsapp']);
    setShowModal(true);
  };

  const handleOpenEdit = (user: User) => {
    setEditingUser(user);
    setName(user.name);
    setEmail(user.email);
    setRole(user.role);
    setRoleLabel(user.roleLabel);
    setPermissions(user.permissions || []);
    setShowModal(true);
  };

  const togglePermission = (key: PermissionKey) => {
    setPermissions((prev) =>
      prev.includes(key) ? prev.filter((p) => p !== key) : [...prev, key]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    if (editingUser) {
      const updated: User = {
        ...editingUser,
        name,
        email,
        role,
        roleLabel,
        permissions,
      };
      onUpdateUser(updated);
    } else {
      const newUser: User = {
        id: `u-${Date.now()}`,
        name,
        email,
        role,
        roleLabel,
        active: true,
        isMaster: role === 'admin_mestre',
        permissions,
      };
      onAddUser(newUser);
    }
    setShowModal(false);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900">
              Controle de Usuários e Permissões (RBAC)
            </h2>
            <p className="text-xs text-slate-500">
              Criação de usuários com níveis de acesso Granular por módulo do sistema ERP.
            </p>
          </div>
        </div>

        <button
          onClick={handleOpenNew}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-md transition"
        >
          <UserPlus className="w-4 h-4" /> Novo Usuário
        </button>
      </div>

      {/* Users List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {users.map((user) => {
          const isCurrent = currentUser.id === user.id;

          return (
            <div
              key={user.id}
              className={`bg-white rounded-2xl border p-5 space-y-4 shadow-xs transition ${
                isCurrent ? 'border-amber-400 ring-2 ring-amber-400/20' : 'border-slate-200 hover:shadow-md'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center font-black text-sm">
                    {user.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                      {user.name}
                      {user.isMaster && (
                        <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded border border-amber-200">
                          MESTRE
                        </span>
                      )}
                    </h3>
                    <span className="text-xs text-slate-500 block">{user.email}</span>
                  </div>
                </div>

                {isCurrent && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                    SESSÃO ATIVA
                  </span>
                )}
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Cargo / Função:</span>
                  <span className="font-bold text-slate-800">{user.roleLabel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Módulos Habilitados:</span>
                  <span className="font-bold text-indigo-700">
                    {user.isMaster ? 'Acesso Total (Admin)' : `${user.permissions.length} módulos`}
                  </span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                {!isCurrent && (
                  <button
                    onClick={() => onSwitchUser(user)}
                    className="flex-1 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold text-xs rounded-xl transition"
                  >
                    Alternar para este Usuário
                  </button>
                )}
                <button
                  onClick={() => handleOpenEdit(user)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition"
                >
                  Editar Permissões
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* User Edit / Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 text-white p-4 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Key className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-sm">
                  {editingUser ? 'Editar Usuário & Permissões' : 'Cadastrar Novo Usuário'}
                </h3>
              </div>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nome Completo:</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Ana Paula Ribeiro"
                    className="w-full p-2.5 border border-slate-300 rounded-xl font-semibold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">E-mail de Acesso:</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ana@empresa.com"
                    className="w-full p-2.5 border border-slate-300 rounded-xl font-semibold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Perfil / Cargo:</label>
                  <select
                    value={role}
                    onChange={(e) => {
                      const newRole = e.target.value as UserRole;
                      setRole(newRole);
                      if (newRole === 'admin_mestre') setRoleLabel('Usuário Mestre (Admin)');
                      if (newRole === 'operador_caixa') setRoleLabel('Operador de Caixa');
                      if (newRole === 'gerente_estoque') setRoleLabel('Gerente de Estoque');
                      if (newRole === 'vendedor_tecnico') setRoleLabel('Vendedor / Técnico');
                    }}
                    className="w-full p-2.5 border border-slate-300 rounded-xl font-bold bg-white"
                  >
                    <option value="operador_caixa">Operador de Caixa</option>
                    <option value="vendedor_tecnico">Vendedor / Técnico</option>
                    <option value="gerente_estoque">Gerente de Estoque</option>
                    <option value="financeiro">Analista Financeiro</option>
                    <option value="admin_mestre">Administrador Mestre</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Descrição do Cargo:</label>
                  <input
                    type="text"
                    value={roleLabel}
                    onChange={(e) => setRoleLabel(e.target.value)}
                    className="w-full p-2.5 border border-slate-300 rounded-xl font-semibold bg-slate-50"
                  />
                </div>
              </div>

              {/* Permissions Checklist */}
              <div>
                <label className="block font-bold text-slate-900 mb-2 text-sm">
                  Permissões de Acesso por Módulo (RBAC):
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto p-3 bg-slate-50 rounded-xl border border-slate-200">
                  {ALL_PERMISSIONS.map((perm) => {
                    const isChecked = permissions.includes(perm.key) || role === 'admin_mestre';

                    return (
                      <label
                        key={perm.key}
                        className={`flex items-start gap-2.5 p-2 rounded-lg border cursor-pointer transition ${
                          isChecked
                            ? 'bg-indigo-50/80 border-indigo-200 text-indigo-950'
                            : 'bg-white border-slate-200 text-slate-600'
                        }`}
                      >
                        <input
                          type="checkbox"
                          disabled={role === 'admin_mestre'}
                          checked={isChecked}
                          onChange={() => togglePermission(perm.key)}
                          className="mt-0.5 rounded text-indigo-600"
                        />
                        <div>
                          <span className="font-bold block leading-tight">{perm.label}</span>
                          <span className="text-[10px] text-slate-500 block">{perm.desc}</span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold shadow-md"
                >
                  Salvar Usuário
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
