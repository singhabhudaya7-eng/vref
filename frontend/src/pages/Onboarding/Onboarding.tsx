import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Shield, ChevronRight, ChevronLeft, Check, Upload, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { veteranService } from '@/services/veteran.service';
import { FORCES } from '@/constants/forces';
import { SKILL_CATEGORIES, PROFICIENCY_LEVELS } from '@/constants/skills';
import { INDIAN_STATES, JOB_TYPES, INDUSTRIES } from '@/constants/states';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/utils/cn';

const STEPS = ['Personal Info', 'Service Details', 'Skills', 'Documents', 'Awards', 'Preferences', 'Review'];

type SkillEntry = { skillName: string; skillCategory: string; proficiencyLevel: string; yearsExp?: number };
type ServiceEntry = { organisation: string; unit?: string; roleTitle: string; fromDate: string; toDate?: string; postingLocation?: string; highlights?: string };

export default function Onboarding() {
  const { user, setUser } = useAuthStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);

  const [skills, setSkills] = useState<SkillEntry[]>([]);
  const [services, setServices] = useState<ServiceEntry[]>([]);
  const [awards, setAwards] = useState<{ awardName: string; awardedBy?: string; year?: number; description?: string }[]>([]);
  const [newSkill, setNewSkill] = useState<SkillEntry>({ skillName: '', skillCategory: '', proficiencyLevel: 'Intermediate' });
  const [newService, setNewService] = useState<ServiceEntry>({ organisation: 'ARMY', roleTitle: '', fromDate: '' });

  const pForm = useForm({ defaultValues: {
    fullName: user?.veteranProfile?.fullName || '',
    bio: user?.veteranProfile?.bio || '',
    currentCity: user?.veteranProfile?.currentCity || '',
    state: user?.veteranProfile?.state || '',
    linkedinUrl: user?.veteranProfile?.linkedinUrl || '',
  }});

  const prefForm = useForm({ defaultValues: {
    willingToRelocate: false, willingForNightShift: false, willingForField: true,
    expectedSalaryMin: '', expectedSalaryMax: '',
  }});

  const [prefLocations, setPrefLocations] = useState<string[]>([]);
  const [prefSectors, setPrefSectors] = useState<string[]>([]);

  const saveStep = async () => {
    setSaving(true);
    try {
      const stepData: Record<string, unknown> = {};
      if (step === 0) Object.assign(stepData, pForm.getValues());
      if (step === 5) {
        const pv = prefForm.getValues();
        Object.assign(stepData, { preferences: { ...pv, preferredLocations: prefLocations, preferredSectors: prefSectors, preferredJobTypes: ['FullTime'] } });
      }
      if (Object.keys(stepData).length > 0) {
        await veteranService.saveOnboardingStep(stepData);
      }
      if (step === 1 && services.length > 0) {
        for (const s of services) await veteranService.addServiceRecord(s);
      }
      if (step === 2 && skills.length > 0) {
        for (const s of skills) await veteranService.addSkill(s);
      }
      setStep(s => s + 1);
    } finally {
      setSaving(false);
    }
  };

  const addSkill = () => {
    if (newSkill.skillName && newSkill.skillCategory) {
      setSkills(prev => [...prev, { ...newSkill }]);
      setNewSkill({ skillName: '', skillCategory: '', proficiencyLevel: 'Intermediate' });
    }
  };

  const addService = () => {
    if (newService.roleTitle && newService.fromDate) {
      setServices(prev => [...prev, { ...newService }]);
      setNewService({ organisation: 'ARMY', roleTitle: '', fromDate: '' });
    }
  };

  if (step >= STEPS.length) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-border p-10 max-w-md w-full text-center shadow-card">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="font-display text-2xl font-bold mb-2">Profile Complete!</h2>
          <p className="text-muted-foreground text-sm mb-6">Your VREF profile is ready. Employers and board members can now discover you.</p>
          <Button className="w-full" onClick={() => navigate('/dashboard')}>Go to Dashboard</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <div className="bg-white border-b border-border sticky top-0 z-10">
        <div className="container max-w-3xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 bg-olive-800 rounded-lg flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-olive-800">VREF Profile Setup</span>
          </div>
          {/* Progress bar */}
          <div className="flex gap-1.5">
            {STEPS.map((s, i) => (
              <div
                key={i}
                className={cn('flex-1 h-1.5 rounded-full transition-colors', i <= step ? 'bg-olive-800' : 'bg-muted')}
              />
            ))}
          </div>
          <div className="flex justify-between mt-1.5 text-xs text-muted-foreground">
            <span>Step {step + 1} of {STEPS.length}</span>
            <span className="font-medium text-olive-800">{STEPS[step]}</span>
          </div>
        </div>
      </div>

      <div className="container max-w-3xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl border border-border p-6 shadow-card">
          {/* Step 0: Personal Info */}
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold mb-4">Personal Information</h2>
              <Input label="Full Name" {...pForm.register('fullName')} required />
              <div className="grid grid-cols-2 gap-4">
                <Input label="Current City" {...pForm.register('currentCity')} placeholder="New Delhi" />
                <div>
                  <label className="block text-sm font-medium mb-1.5">State</label>
                  <Select onValueChange={v => pForm.setValue('state', v)}>
                    <SelectTrigger><SelectValue placeholder="Select state" /></SelectTrigger>
                    <SelectContent>{INDIAN_STATES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">About Me / Bio</label>
                <textarea {...pForm.register('bio')} rows={4} className="w-full rounded-lg border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-olive-800 resize-none" placeholder="Briefly describe your service background, expertise, and what you're looking for in your next role..." maxLength={500} />
              </div>
              <Input label="LinkedIn URL (optional)" {...pForm.register('linkedinUrl')} placeholder="https://linkedin.com/in/your-profile" />
            </div>
          )}

          {/* Step 1: Service Details */}
          {step === 1 && (
            <div>
              <h2 className="font-display text-xl font-bold mb-4">Service History</h2>
              <div className="border border-border rounded-xl p-4 mb-4 bg-muted/30">
                <h3 className="font-medium text-sm mb-3">Add Service Record</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium mb-1 block">Organisation</label>
                    <Select value={newService.organisation} onValueChange={v => setNewService(s => ({ ...s, organisation: v }))}>
                      <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                      <SelectContent>{FORCES.map(f => <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <Input label="Unit/Battalion" value={newService.unit || ''} onChange={e => setNewService(s => ({ ...s, unit: e.target.value }))} placeholder="e.g. 7 Rajput" className="h-8 text-sm" />
                  <Input label="Role/Trade" value={newService.roleTitle} onChange={e => setNewService(s => ({ ...s, roleTitle: e.target.value }))} placeholder="e.g. Company Commander" className="h-8 text-sm" required />
                  <Input label="Posting Location" value={newService.postingLocation || ''} onChange={e => setNewService(s => ({ ...s, postingLocation: e.target.value }))} className="h-8 text-sm" />
                  <Input label="From Date" type="date" value={newService.fromDate} onChange={e => setNewService(s => ({ ...s, fromDate: e.target.value }))} className="h-8 text-sm" required />
                  <Input label="To Date (or leave blank)" type="date" value={newService.toDate || ''} onChange={e => setNewService(s => ({ ...s, toDate: e.target.value }))} className="h-8 text-sm" />
                </div>
                <Button type="button" size="sm" onClick={addService} className="mt-3" disabled={!newService.roleTitle || !newService.fromDate}>
                  <Plus className="w-3.5 h-3.5" />Add Record
                </Button>
              </div>
              {services.length > 0 && (
                <div className="space-y-2">
                  {services.map((s, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-border bg-olive-50">
                      <div>
                        <p className="text-sm font-medium">{s.roleTitle}</p>
                        <p className="text-xs text-muted-foreground">{s.organisation.replace(/_/g, ' ')} · {s.fromDate}{s.toDate && ` → ${s.toDate}`}</p>
                      </div>
                      <button onClick={() => setServices(prev => prev.filter((_, j) => j !== i))} className="text-destructive hover:bg-red-50 p-1 rounded">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {services.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">Add at least one service record to continue</p>}
            </div>
          )}

          {/* Step 2: Skills */}
          {step === 2 && (
            <div>
              <h2 className="font-display text-xl font-bold mb-4">Skills & Expertise</h2>
              <div className="border border-border rounded-xl p-4 mb-4 bg-muted/30">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium mb-1 block">Category</label>
                    <Select value={newSkill.skillCategory} onValueChange={v => setNewSkill(s => ({ ...s, skillCategory: v }))}>
                      <SelectTrigger className="h-8 text-sm"><SelectValue placeholder="Select category" /></SelectTrigger>
                      <SelectContent>{SKILL_CATEGORIES.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <Input label="Skill Name" value={newSkill.skillName} onChange={e => setNewSkill(s => ({ ...s, skillName: e.target.value }))} placeholder="e.g. Close Protection" className="h-8 text-sm" />
                  <div>
                    <label className="text-xs font-medium mb-1 block">Proficiency</label>
                    <Select value={newSkill.proficiencyLevel} onValueChange={v => setNewSkill(s => ({ ...s, proficiencyLevel: v }))}>
                      <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                      <SelectContent>{PROFICIENCY_LEVELS.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <Input label="Years Exp." type="number" value={newSkill.yearsExp || ''} onChange={e => setNewSkill(s => ({ ...s, yearsExp: Number(e.target.value) }))} className="h-8 text-sm" placeholder="5" />
                </div>
                <Button type="button" size="sm" onClick={addSkill} className="mt-3" disabled={!newSkill.skillName || !newSkill.skillCategory}>
                  <Plus className="w-3.5 h-3.5" />Add Skill
                </Button>
              </div>
              {skills.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {skills.map((s, i) => (
                    <div key={i} className="flex items-center gap-1.5 bg-olive-50 border border-olive-200 rounded-full px-3 py-1 text-xs">
                      <span className="font-medium text-olive-800">{s.skillName}</span>
                      <span className="text-muted-foreground">· {s.proficiencyLevel}</span>
                      <button onClick={() => setSkills(prev => prev.filter((_, j) => j !== i))} className="text-muted-foreground hover:text-destructive ml-1">×</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Step 3: Documents */}
          {step === 3 && (
            <div>
              <h2 className="font-display text-xl font-bold mb-2">Upload Documents</h2>
              <p className="text-sm text-muted-foreground mb-6">Upload your service-related documents for profile verification. Accepted: PDF, JPG, PNG (max 10MB)</p>
              <div className="space-y-3">
                {['Discharge Certificate', 'PPO (Pension Payment Order)', 'Identity Proof', 'Service Certificate'].map(doc => (
                  <div key={doc} className="flex items-center justify-between p-4 border border-border rounded-xl bg-white">
                    <div>
                      <p className="text-sm font-medium">{doc}</p>
                      <p className="text-xs text-muted-foreground">PDF or Image</p>
                    </div>
                    <label className="cursor-pointer">
                      <input type="file" accept="application/pdf,image/*" className="hidden" onChange={async (e) => {
                        const file = e.target.files?.[0]; if (!file) return;
                        const fd = new FormData(); fd.append('file', file); fd.append('docType', doc.split(' ')[0]);
                        await veteranService.uploadDocument(fd);
                      }} />
                      <Button type="button" size="sm" variant="outline" asChild>
                        <span><Upload className="w-3.5 h-3.5" />Upload</span>
                      </Button>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 4: Awards */}
          {step === 4 && (
            <div>
              <h2 className="font-display text-xl font-bold mb-4">Awards & Training</h2>
              <div className="border border-border rounded-xl p-4 mb-4 bg-muted/30">
                <h3 className="font-medium text-sm mb-3">Add Award</h3>
                <AwardForm onAdd={async (a) => { await veteranService.addAward(a); setAwards(prev => [...prev, a as any]); }} />
              </div>
              {awards.length > 0 && (
                <div className="space-y-2">
                  {awards.map((a, i) => (
                    <div key={i} className="p-3 rounded-xl border border-border">
                      <p className="text-sm font-medium">{a.awardName}</p>
                      {a.awardedBy && <p className="text-xs text-muted-foreground">{a.awardedBy}{a.year && ` · ${a.year}`}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Step 5: Preferences */}
          {step === 5 && (
            <div>
              <h2 className="font-display text-xl font-bold mb-4">Job Preferences</h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium mb-2">Preferred Locations (select multiple)</label>
                  <Select onValueChange={v => setPrefLocations(prev => prev.includes(v) ? prev : [...prev, v])}>
                    <SelectTrigger><SelectValue placeholder="Add preferred states" /></SelectTrigger>
                    <SelectContent>{INDIAN_STATES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                  </Select>
                  {prefLocations.length > 0 && <div className="flex flex-wrap gap-1.5 mt-2">{prefLocations.map(l => <Badge key={l} variant="outline" className="text-xs">{l} <button onClick={() => setPrefLocations(p => p.filter(x => x !== l))} className="ml-1">×</button></Badge>)}</div>}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Preferred Sectors</label>
                  <Select onValueChange={v => setPrefSectors(prev => prev.includes(v) ? prev : [...prev, v])}>
                    <SelectTrigger><SelectValue placeholder="Add preferred industries" /></SelectTrigger>
                    <SelectContent>{INDUSTRIES.map(i => <SelectItem key={i} value={i}>{i}</SelectItem>)}</SelectContent>
                  </Select>
                  {prefSectors.length > 0 && <div className="flex flex-wrap gap-1.5 mt-2">{prefSectors.map(s => <Badge key={s} variant="outline" className="text-xs">{s} <button onClick={() => setPrefSectors(p => p.filter(x => x !== s))} className="ml-1">×</button></Badge>)}</div>}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Input label="Expected Salary Min (₹/month)" type="number" {...prefForm.register('expectedSalaryMin')} placeholder="30000" />
                  <Input label="Expected Salary Max (₹/month)" type="number" {...prefForm.register('expectedSalaryMax')} placeholder="80000" />
                </div>
                <div className="space-y-3">
                  {[
                    { field: 'willingToRelocate', label: 'Willing to Relocate' },
                    { field: 'willingForNightShift', label: 'Available for Night Shifts' },
                    { field: 'willingForField', label: 'Available for Field Work' },
                  ].map(({ field, label }) => (
                    <label key={field} className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" {...prefForm.register(field as 'willingToRelocate')} className="w-4 h-4 accent-olive-800" />
                      <span className="text-sm">{label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 6: Review */}
          {step === 6 && (
            <div>
              <h2 className="font-display text-xl font-bold mb-4">Review & Submit</h2>
              <div className="space-y-3">
                {[
                  { label: 'Personal Info', done: true },
                  { label: 'Service Records', done: services.length > 0, note: `${services.length} records added` },
                  { label: 'Skills', done: skills.length > 0, note: `${skills.length} skills added` },
                  { label: 'Documents', done: true, note: 'Can be added anytime' },
                  { label: 'Awards', done: true, note: `${awards.length} awards added` },
                  { label: 'Preferences', done: prefLocations.length > 0 },
                ].map(item => (
                  <div key={item.label} className="flex items-center justify-between p-3 rounded-xl border border-border">
                    <div className="flex items-center gap-2">
                      <div className={cn('w-5 h-5 rounded-full flex items-center justify-center', item.done ? 'bg-green-500' : 'bg-amber-400')}>
                        <Check className="w-3 h-3 text-white" />
                      </div>
                      <span className="text-sm font-medium">{item.label}</span>
                    </div>
                    {item.note && <span className="text-xs text-muted-foreground">{item.note}</span>}
                  </div>
                ))}
              </div>
              <div className="mt-6 p-4 bg-olive-50 border border-olive-200 rounded-xl">
                <p className="text-sm text-olive-800">By submitting, your profile will be visible to employers and board members. You can edit your profile anytime from the dashboard.</p>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8 pt-6 border-t border-border">
            <Button type="button" variant="outline" onClick={() => setStep(s => s - 1)} disabled={step === 0}>
              <ChevronLeft className="w-4 h-4" />Back
            </Button>
            <Button type="button" onClick={saveStep} loading={saving}>
              {step === STEPS.length - 1 ? 'Submit Profile' : 'Save & Continue'}
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function AwardForm({ onAdd }: { onAdd: (a: Record<string, unknown>) => void }) {
  const [data, setData] = useState({ awardName: '', awardedBy: '', year: '', description: '' });
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        <Input placeholder="Award Name" value={data.awardName} onChange={e => setData(d => ({ ...d, awardName: e.target.value }))} className="h-8 text-sm" />
        <Input placeholder="Awarded By" value={data.awardedBy} onChange={e => setData(d => ({ ...d, awardedBy: e.target.value }))} className="h-8 text-sm" />
        <Input placeholder="Year" type="number" value={data.year} onChange={e => setData(d => ({ ...d, year: e.target.value }))} className="h-8 text-sm" />
      </div>
      <Button type="button" size="sm" onClick={() => { if (data.awardName) { onAdd({ ...data, year: data.year ? Number(data.year) : undefined }); setData({ awardName: '', awardedBy: '', year: '', description: '' }); } }} disabled={!data.awardName}>
        <Plus className="w-3.5 h-3.5" />Add Award
      </Button>
    </div>
  );
}
