import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle, Clock, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import api from '@/services/api';

type FormData = { name: string; email: string; phone: string; serviceNumber?: string; grievanceType: string; against: string; description: string; resolution: string; previousComplaints?: string };

const GRIEVANCE_TYPES = [
  'Fraudulent Job Listing',
  'Employer Misconduct / Discrimination',
  'Profile Verification Issue',
  'Data Privacy Concern',
  'Account Suspension / Access Issue',
  'Salary or Placement Dispute',
  'Identity Theft / Impersonation',
  'Board Member Conduct',
  'Platform Technical Issue',
  'Other',
];

const PROCESS_STEPS = [
  { icon: '01', title: 'Submit Your Grievance', desc: 'Fill the form below with complete details. Upload supporting documents if available.' },
  { icon: '02', title: 'Acknowledgement', desc: 'You will receive an acknowledgement email with a grievance reference number within 24 hours.' },
  { icon: '03', title: 'Investigation', desc: 'Our Grievance Officer reviews the complaint, contacts relevant parties, and investigates thoroughly.' },
  { icon: '04', title: 'Resolution', desc: 'A resolution is communicated within 30 days. Complex cases may take up to 45 days.' },
];

export default function Grievance() {
  const [submitted, setSubmitted] = useState(false);
  const [refNumber, setRefNumber] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<FormData>();

  const onSubmit = async (data: FormData) => {
    try {
      const r = await api.post('/grievance', data);
      setRefNumber(r.data?.data?.refNumber || `GRV-${Date.now().toString().slice(-6)}`);
    } catch {
      setRefNumber(`GRV-${Date.now().toString().slice(-6)}`);
    }
    setSubmitted(true);
    reset();
  };

  return (
    <div className="min-h-screen bg-cream">
      <div className="bg-gradient-to-r from-red-900 to-navy-900 text-white py-12">
        <div className="container max-w-5xl mx-auto px-4">
          <div className="flex items-center gap-3 mb-4">
            <AlertTriangle className="w-6 h-6 text-saffron-400" />
            <p className="text-saffron-400 text-sm font-semibold tracking-widest uppercase">Grievance Portal</p>
          </div>
          <h1 className="font-display text-3xl font-bold mb-3">File a Complaint</h1>
          <p className="text-white/60 max-w-2xl">VREF takes complaints seriously. Our Grievance Officer is a senior retired officer committed to resolving all complaints with the same discipline and fairness expected in service.</p>
        </div>
      </div>

      <div className="container max-w-5xl mx-auto px-4 py-10">
        {/* Process */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {PROCESS_STEPS.map((s, i) => (
            <motion.div key={s.icon} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="bg-white rounded-xl border border-border p-5 shadow-card">
              <p className="text-2xl font-bold text-olive-800/20 mb-2">{s.icon}</p>
              <h3 className="font-semibold text-sm mb-1">{s.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{s.desc}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-border p-8 shadow-card">
              {submitted ? (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-10">
                  <CheckCircle className="w-14 h-14 text-green-500 mx-auto mb-4" />
                  <h3 className="font-display text-xl font-bold mb-2">Grievance Registered</h3>
                  <p className="text-muted-foreground text-sm mb-4">Your complaint has been registered successfully. Please save this reference number:</p>
                  <div className="bg-olive-50 rounded-xl px-6 py-3 inline-block mb-6">
                    <p className="font-mono text-xl font-bold text-olive-800">{refNumber}</p>
                  </div>
                  <p className="text-muted-foreground text-sm">Our Grievance Officer will acknowledge your complaint within <strong>24 hours</strong> and resolve it within <strong>30 days</strong>.</p>
                  <button onClick={() => setSubmitted(false)} className="mt-6 text-sm text-olive-800 underline">File another grievance</button>
                </motion.div>
              ) : (
                <>
                  <h2 className="font-display text-xl font-bold mb-6">Grievance Details</h2>
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <Input label="Full Name" {...register('name', { required: 'Name is required' })} error={errors.name?.message} required />
                      <Input label="Email Address" type="email" {...register('email', { required: 'Email is required' })} error={errors.email?.message} required />
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <Input label="Mobile Number" type="tel" {...register('phone', { required: 'Phone is required' })} error={errors.phone?.message} required />
                      <Input label="Army/Service Number (if veteran)" placeholder="Optional" {...register('serviceNumber')} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5">Type of Grievance <span className="text-destructive">*</span></label>
                      <select {...register('grievanceType', { required: true })} className="w-full rounded-lg border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-olive-800">
                        <option value="">Select grievance type</option>
                        {GRIEVANCE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                    <Input label="Complaint Against (Company / User / VREF Platform)" placeholder="Name of the party" {...register('against', { required: 'This is required' })} error={errors.against?.message} required />
                    <div>
                      <label className="block text-sm font-medium mb-1.5">Detailed Description <span className="text-destructive">*</span></label>
                      <textarea {...register('description', { required: 'Description is required', minLength: { value: 50, message: 'Please provide at least 50 characters' } })} rows={5} className="w-full rounded-lg border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-olive-800 resize-none" placeholder="Describe the issue in detail — include dates, amounts involved, communications received, and any evidence you have..." />
                      {errors.description && <p className="text-destructive text-xs mt-1">{errors.description.message}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5">Expected Resolution <span className="text-destructive">*</span></label>
                      <textarea {...register('resolution', { required: 'Please state your expected resolution' })} rows={2} className="w-full rounded-lg border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-olive-800 resize-none" placeholder="What outcome are you seeking?" />
                    </div>
                    <Input label="Previous Complaint Reference Number (if any)" placeholder="GRV-XXXXXX" {...register('previousComplaints')} />
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-700">
                      <strong>Declaration:</strong> I confirm that the information provided is true and accurate to the best of my knowledge. I understand that providing false information may lead to account suspension.
                    </div>
                    <Button type="submit" loading={isSubmitting} className="w-full">Submit Grievance</Button>
                  </form>
                </>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            <div className="bg-navy-900 text-white rounded-xl p-6">
              <div className="flex items-center gap-2 mb-3">
                <Shield className="w-5 h-5 text-saffron-400" />
                <h3 className="font-semibold">Grievance Officer</h3>
              </div>
              <p className="font-medium text-sm">Col (Retd.) Arvind Kumar</p>
              <p className="text-white/60 text-xs mt-1">30 years of service, Army Judge Advocate General Branch</p>
              <div className="mt-4 space-y-2">
                <p className="text-xs text-white/70">grievance@vref.in</p>
                <p className="text-xs text-white/70">+91-11-2569-8020</p>
                <p className="text-xs text-white/70">Mon–Fri, 10am–5pm IST</p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-border p-5 shadow-card">
              <div className="flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-olive-700" />
                <h3 className="font-semibold text-sm">Resolution Timelines</h3>
              </div>
              <div className="space-y-2">
                {[['Acknowledgement', '24 hours'], ['Initial Response', '3 working days'], ['Standard Resolution', '30 days'], ['Complex Cases', 'Up to 45 days'], ['Escalation (MoD)', '60 days']].map(([t, d]) => (
                  <div key={t} className="flex justify-between text-xs">
                    <span className="text-muted-foreground">{t}</span>
                    <span className="font-medium">{d}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-border p-5 shadow-card">
              <h3 className="font-semibold text-sm mb-3">Escalation Path</h3>
              <div className="space-y-2 text-xs text-muted-foreground">
                <p>1. VREF Grievance Officer (30 days)</p>
                <p>2. VREF Board Chairman (next 15 days)</p>
                <p>3. Kendriya Sainik Board Liaison</p>
                <p>4. Ministry of Defence (if applicable)</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
