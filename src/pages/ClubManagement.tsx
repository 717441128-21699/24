import { useState, useMemo } from 'react';
import { useGameStore } from '@/store';
import { Club } from '@/types';
import { getStaffRoleLabel } from '@/utils/helpers';
import { cn } from '@/lib/utils';
import ClubBadge from '@/components/ClubBadge';
import {
  Building2,
  Users,
  Save,
  Crown,
  Briefcase,
  User,
  UserPlus,
  Heart,
  Search,
} from 'lucide-react';

const staffIconMap: Record<string, typeof Crown> = {
  president: Crown,
  manager: Briefcase,
  headCoach: User,
  assistantCoach: UserPlus,
  physio: Heart,
  scout: Search,
};

export default function ClubManagement() {
  const [activeTab, setActiveTab] = useState<'info' | 'staff'>('info');
  const currentClubId = useGameStore(s => s.currentClubId);
  const clubs = useGameStore(s => s.clubs);
  const staffObj = useGameStore(s => s.staff);
  const getClubStaff = useGameStore(s => s.getClubStaff);
  const updateClubInfo = useGameStore(s => s.updateClubInfo);

  const club = useMemo(() => clubs[currentClubId], [clubs, currentClubId]);
  const staff = useMemo(() => getClubStaff(currentClubId), [getClubStaff, currentClubId, staffObj]);

  const [formData, setFormData] = useState<Partial<Club>>({
    name: club?.name || '',
    stadiumName: club?.stadiumName || '',
    primaryColor: club?.primaryColor || '#1e3a8a',
    secondaryColor: club?.secondaryColor || '#fbbf24',
  });

  const handleSave = () => {
    if (formData.name || formData.stadiumName || formData.primaryColor || formData.secondaryColor) {
      updateClubInfo(formData);
    }
  };

  const tabs = [
    { key: 'info' as const, label: '俱乐部信息', icon: Building2 },
    { key: 'staff' as const, label: '人员架构', icon: Users },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-white">俱乐部管理</h1>
        <p className="text-sm text-gray-400 mt-1">管理您的俱乐部信息与人员团队</p>
      </div>

      <div className="glass-card rounded-xl p-2 inline-flex gap-1">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={cn(
              'flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all',
              activeTab === key
                ? 'bg-trophy-500/20 text-trophy-400 border border-trophy-500/30'
                : 'text-gray-400 hover:text-white hover:bg-card-hover'
            )}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'info' && (
        <div className="glass-card rounded-xl p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <h3 className="text-sm text-gray-400 mb-4">队徽预览</h3>
              <div className="flex flex-col items-center justify-center p-6 bg-card-hover/50 rounded-xl">
                <ClubBadge
                  primaryColor={formData.primaryColor || '#1e3a8a'}
                  secondaryColor={formData.secondaryColor || '#fbbf24'}
                  name={formData.name || club?.name}
                  size="xl"
                />
                <p className="mt-4 text-lg font-display font-bold text-white">
                  {formData.name || club?.name}
                </p>
                <p className="text-xs text-gray-500">{formData.stadiumName || club?.stadiumName}</p>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">队名</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-bg-secondary border border-card-border rounded-lg text-white placeholder-gray-500 focus:border-trophy-500/50 focus:outline-none transition-colors"
                  placeholder="输入球队名称"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">主场球场</label>
                <input
                  type="text"
                  value={formData.stadiumName}
                  onChange={e => setFormData({ ...formData, stadiumName: e.target.value })}
                  className="w-full px-4 py-2.5 bg-bg-secondary border border-card-border rounded-lg text-white placeholder-gray-500 focus:border-trophy-500/50 focus:outline-none transition-colors"
                  placeholder="输入主场球场名称"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">主色调</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={formData.primaryColor}
                      onChange={e => setFormData({ ...formData, primaryColor: e.target.value })}
                      className="w-12 h-12 rounded-lg bg-transparent border border-card-border cursor-pointer"
                    />
                    <input
                      type="text"
                      value={formData.primaryColor}
                      onChange={e => setFormData({ ...formData, primaryColor: e.target.value })}
                      className="flex-1 px-3 py-2 bg-bg-secondary border border-card-border rounded-lg text-white text-sm focus:border-trophy-500/50 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">副色调</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={formData.secondaryColor}
                      onChange={e => setFormData({ ...formData, secondaryColor: e.target.value })}
                      className="w-12 h-12 rounded-lg bg-transparent border border-card-border cursor-pointer"
                    />
                    <input
                      type="text"
                      value={formData.secondaryColor}
                      onChange={e => setFormData({ ...formData, secondaryColor: e.target.value })}
                      className="flex-1 px-3 py-2 bg-bg-secondary border border-card-border rounded-lg text-white text-sm focus:border-trophy-500/50 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <button
                  onClick={handleSave}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-trophy-600 to-trophy-500 text-black font-medium rounded-lg hover:from-trophy-500 hover:to-trophy-400 transition-all shadow-lg shadow-trophy-500/20"
                >
                  <Save className="w-4 h-4" />
                  保存更改
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'staff' && (
        <div className="glass-card rounded-xl p-6">
          <h3 className="text-lg font-display font-bold text-white mb-5">团队成员</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {staff.map(member => {
              const IconComp = staffIconMap[member.role] || User;
              return (
                <div
                  key={member.id}
                  className="bg-card-hover/50 rounded-xl p-5 border border-card-border card-3d"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-trophy-600 to-trophy-700 flex items-center justify-center flex-shrink-0">
                      <IconComp className="w-7 h-7 text-black" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-trophy-400 font-medium">
                        {getStaffRoleLabel(member.role as any)}
                      </p>
                      <h4 className="text-white font-bold mt-0.5 truncate">{member.name}</h4>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs text-gray-400">能力值</span>
                      <span className="text-sm font-bold text-trophy-400 font-display">
                        {member.ability}
                      </span>
                    </div>
                    <div className="h-2 bg-card-border rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-trophy-600 to-trophy-400 rounded-full transition-all"
                        style={{ width: `${member.ability}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
