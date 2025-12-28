"use client";

import React from 'react';
import { useApp } from '../context/AppContext';
import { MOCK_USERS } from '../lib/mockData';
import { User, Shield, Mail, Clock, MoreVertical } from 'lucide-react';

const UserManagement = () => {
  const { currentUser, switchUser } = useApp();

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">User Management</h1>
          <p className="text-slate-600 mt-1">Manage team access and permissions</p>
        </div>
      </div>

      <div className="bg-slate-50 border-2 border-slate-300 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-300 bg-white">
                <th className="p-4 text-sm font-medium text-slate-700">User</th>
                <th className="p-4 text-sm font-medium text-slate-700">Role</th>
                <th className="p-4 text-sm font-medium text-slate-700">Email</th>
                <th className="p-4 text-sm font-medium text-slate-700">Status</th>
                <th className="p-4 text-sm font-medium text-slate-700 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {MOCK_USERS.map((user) => {
                const isCurrent = currentUser ? user.id === currentUser.id : false;
                return (
                  <tr key={user.id} className={`hover:bg-slate-100 transition-colors ${isCurrent ? 'bg-blue-50' : ''}`}>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center overflow-hidden border border-slate-300">
                          {user.avatar ? (
                            <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                          ) : (
                            <User className="text-slate-400" size={20} />
                          )}
                        </div>
                        <div>
                          <div className="font-medium text-slate-900 flex items-center gap-2">
                            {user.name}
                            {isCurrent && (
                              <span className="text-[10px] bg-blue-500 text-white px-1.5 py-0.5 rounded-full">YOU</span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500">ID: {user.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Shield size={14} className={
                          user.role === 'Admin' ? 'text-purple-400' : 
                          user.role === 'Editor' ? 'text-blue-400' : 'text-slate-400'
                        } />
                        <span className={`text-sm font-medium ${
                          user.role === 'Admin' ? 'text-purple-400' : 
                          user.role === 'Editor' ? 'text-blue-400' : 'text-slate-400'
                        }`}>
                          {user.role}
                        </span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-slate-600 text-sm">
                        <Mail size={14} />
                        {user.email}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-500/10 text-green-400">
                        Active
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {!isCurrent && (
                        <button 
                          onClick={() => switchUser(user.id)}
                          className="text-xs bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          Switch to User
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 flex items-start gap-3">
        <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400 shrink-0">
          <Shield size={20} />
        </div>
        <div>
          <h3 className="text-blue-400 font-bold mb-1">Demo Mode: User Switching</h3>
          <p className="text-sm text-blue-200/70">
            In this demo, you can switch between users to test different roles. 
            Admins have full access, Editors can modify inventory, and Viewers are read-only (permissions logic simulated).
          </p>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
