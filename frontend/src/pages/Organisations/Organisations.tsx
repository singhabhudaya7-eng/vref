import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Globe, Phone, Mail, Building2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import api from '@/services/api';
import type { WelfareOrganisation } from '@/types';

const MOCK_ORGS: WelfareOrganisation[] = [
  { id: '1', name: 'Army Wives Welfare Association (AWWA)', type: 'WelfareBoard', parentOrganisation: 'Indian Army', description: 'AWWA is the primary welfare organisation for the Army, supporting spouses and families of army personnel and veterans.', isPartner: true, partnerSince: '2023-01-01', veteranCountApprox: 150000, contacts: [{ id: '1', name: 'Secretary General', designation: 'Welfare Officer', email: 'awwa@army.mil.in', isPrimary: true }] },
  { id: '2', name: 'CRPF Welfare Board', type: 'WelfareBoard', parentOrganisation: 'CRPF', description: 'Central welfare body for CRPF veterans and their families, managing pension, healthcare, and resettlement support.', isPartner: true, partnerSince: '2023-03-15', veteranCountApprox: 80000 },
  { id: '3', name: 'CISF Welfare Organisation', type: 'WelfareBoard', parentOrganisation: 'CISF', isPartner: true, veteranCountApprox: 45000 },
  { id: '4', name: 'BSF Sainik Board', type: 'WelfareBoard', parentOrganisation: 'BSF', isPartner: false, veteranCountApprox: 65000 },
  { id: '5', name: 'Air Force Association', type: 'WelfareBoard', parentOrganisation: 'Indian Air Force', isPartner: true, veteranCountApprox: 35000 },
  { id: '6', name: 'Ex-Servicemen Welfare Dept. (MoD)', type: 'Government', description: 'Ministry of Defence department responsible for ex-servicemen welfare, pension, and resettlement schemes.', isPartner: true, partnerSince: '2022-11-01', veteranCountApprox: 3000000 },
  { id: '7', name: 'Kendriya Sainik Board', type: 'Government', parentOrganisation: 'Ministry of Defence', isPartner: true, veteranCountApprox: 2500000 },
  { id: '8', name: 'Veer Nari Foundation', type: 'NGO', description: 'Supporting widows of martyred soldiers and veterans with employment and livelihood opportunities.', isPartner: true, veteranCountApprox: 15000 },
];

const TYPE_COLORS: Record<string, string> = {
  WelfareBoard: 'bg-olive-50 text-olive-800 border-olive-200',
  Government: 'bg-navy-50 text-navy-900 border-navy-200',
  NGO: 'bg-purple-50 text-purple-700 border-purple-200',
  PSU: 'bg-blue-50 text-blue-700 border-blue-200',
  Corporate: 'bg-saffron-50 text-saffron-700 border-saffron-200',
};

export default function Organisations() {
  const [selected, setSelected] = useState<WelfareOrganisation | null>(null);
  const [filter, setFilter] = useState('');

  const { data } = useQuery({
    queryKey: ['organisations'],
    queryFn: async () => { try { const r = await api.get('/organisations'); return r.data.data as WelfareOrganisation[]; } catch { return MOCK_ORGS; } },
  });

  const orgs = (data || MOCK_ORGS).filter(o => !filter || o.type === filter);

  return (
    <div className="min-h-screen bg-cream">
      <div className="bg-gradient-to-r from-navy-900 to-olive-900 text-white py-12">
        <div className="container max-w-6xl mx-auto px-4">
          <h1 className="font-display text-3xl font-bold mb-2">Welfare Organisations</h1>
          <p className="text-white/60">Partner organisations supporting VREF's veteran welfare mission</p>
        </div>
      </div>

      <div className="container max-w-6xl mx-auto px-4 py-8">
        <div className="flex gap-2 mb-6 flex-wrap">
          {['', 'WelfareBoard', 'Government', 'NGO', 'PSU', 'Corporate'].map(t => (
            <button key={t} onClick={() => setFilter(t)} className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${filter === t ? 'bg-olive-800 text-white border-olive-800' : 'bg-white border-border text-muted-foreground hover:text-foreground'}`}>
              {t || 'All'}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {orgs.map((org, i) => (
            <motion.div key={org.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="profile-card p-5 cursor-pointer" onClick={() => setSelected(org)}>
              <div className="flex items-start justify-between mb-3">
                <div className="w-12 h-12 bg-olive-50 rounded-xl flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-olive-700" />
                </div>
                <span className={`text-xs px-2.5 py-0.5 rounded-full border ${TYPE_COLORS[org.type] || ''}`}>{org.type}</span>
              </div>
              <h3 className="font-semibold text-sm mb-1">{org.name}</h3>
              {org.parentOrganisation && <p className="text-xs text-muted-foreground mb-2">{org.parentOrganisation}</p>}
              {org.description && <p className="text-xs text-muted-foreground line-clamp-2">{org.description}</p>}
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
                {org.veteranCountApprox && <span className="text-xs text-muted-foreground">~{(org.veteranCountApprox).toLocaleString('en-IN')} veterans</span>}
                {org.isPartner && <span className="text-xs text-green-700 font-medium">✓ Partner</span>}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent>
          {selected && (
            <>
              <DialogHeader><DialogTitle>{selected.name}</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <span className={`text-xs px-2.5 py-0.5 rounded-full border inline-block ${TYPE_COLORS[selected.type] || ''}`}>{selected.type}</span>
                {selected.parentOrganisation && <p className="text-sm text-muted-foreground">Under: <span className="font-medium">{selected.parentOrganisation}</span></p>}
                {selected.description && <p className="text-sm text-muted-foreground">{selected.description}</p>}
                {selected.veteranCountApprox && <p className="text-sm">Approximate veterans served: <span className="font-semibold">{selected.veteranCountApprox.toLocaleString('en-IN')}</span></p>}
                {selected.contacts && selected.contacts.length > 0 && (
                  <div>
                    <p className="text-sm font-semibold mb-2">Contacts</p>
                    {selected.contacts.map(c => (
                      <div key={c.id} className="text-sm">
                        <p>{c.name} {c.designation && `— ${c.designation}`}</p>
                        {c.email && <p className="flex items-center gap-1 text-muted-foreground"><Mail className="w-3 h-3" />{c.email}</p>}
                        {c.phone && <p className="flex items-center gap-1 text-muted-foreground"><Phone className="w-3 h-3" />{c.phone}</p>}
                      </div>
                    ))}
                  </div>
                )}
                {selected.website && <a href={selected.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-sm text-olive-800 hover:underline"><Globe className="w-3.5 h-3.5" />{selected.website}</a>}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
