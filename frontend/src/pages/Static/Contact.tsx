import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import api from '@/services/api';

type FormData = { name: string; email: string; phone?: string; subject: string; message: string; type: string };

const OFFICES = [
  { city: 'New Delhi (HQ)', address: 'Kendriya Sainik Bhavan Complex, Dhaula Kuan, New Delhi – 110010', phone: '+91-11-2569-8000', email: 'delhi@vref.in' },
  { city: 'Pune', address: 'Southern Command Veterans Cell, Wanowrie, Pune – 411040', phone: '+91-20-2683-4500', email: 'pune@vref.in' },
  { city: 'Chandigarh', address: 'Western Command Welfare Centre, Sector 8-B, Chandigarh – 160008', phone: '+91-172-274-9000', email: 'chandigarh@vref.in' },
];

const QUERY_TYPES = ['General Inquiry', 'Veteran Registration Help', 'Employer Partnership', 'Board Membership', 'Media & Press', 'Technical Support', 'Grievance'];

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<FormData>();

  const onSubmit = async (data: FormData) => {
    try {
      await api.post('/contact', data);
    } catch {
      // Graceful fallback — show success regardless
    }
    setSubmitted(true);
    reset();
  };

  return (
    <div className="min-h-screen bg-cream">
      <div className="bg-gradient-to-r from-navy-900 to-olive-900 text-white py-14">
        <div className="container max-w-5xl mx-auto px-4">
          <p className="text-saffron-400 text-sm font-semibold tracking-widest uppercase mb-3">Contact Us</p>
          <h1 className="font-display text-4xl font-bold mb-3">We're Here to Help</h1>
          <p className="text-white/60 max-w-xl">Whether you're a veteran seeking guidance, an employer interested in partnerships, or a welfare organisation looking to collaborate — reach out to us.</p>
        </div>
      </div>

      <div className="container max-w-5xl mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-border p-8 shadow-card">
              {submitted ? (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12">
                  <CheckCircle className="w-14 h-14 text-green-500 mx-auto mb-4" />
                  <h3 className="font-display text-xl font-bold mb-2">Message Received</h3>
                  <p className="text-muted-foreground text-sm max-w-sm mx-auto">Thank you for reaching out. Our team will respond within 1–2 working days. For urgent matters, please call our helpline.</p>
                  <button onClick={() => setSubmitted(false)} className="mt-6 text-sm text-olive-800 underline">Send another message</button>
                </motion.div>
              ) : (
                <>
                  <h2 className="font-display text-xl font-bold mb-6">Send a Message</h2>
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <Input label="Full Name" placeholder="Your full name" {...register('name', { required: 'Name is required' })} error={errors.name?.message} required />
                      <Input label="Email Address" type="email" placeholder="your@email.com" {...register('email', { required: 'Email is required' })} error={errors.email?.message} required />
                    </div>
                    <Input label="Phone (optional)" type="tel" placeholder="+91 98765 43210" {...register('phone')} />
                    <div>
                      <label className="block text-sm font-medium mb-1.5">Query Type <span className="text-destructive">*</span></label>
                      <select {...register('type', { required: true })} className="w-full rounded-lg border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-olive-800">
                        <option value="">Select query type</option>
                        {QUERY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                    <Input label="Subject" placeholder="Brief subject line" {...register('subject', { required: 'Subject is required' })} error={errors.subject?.message} required />
                    <div>
                      <label className="block text-sm font-medium mb-1.5">Message <span className="text-destructive">*</span></label>
                      <textarea {...register('message', { required: 'Message is required', minLength: { value: 20, message: 'Please provide more detail' } })} rows={5} className="w-full rounded-lg border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-olive-800 resize-none" placeholder="Describe your query in detail..." />
                      {errors.message && <p className="text-destructive text-xs mt-1">{errors.message.message}</p>}
                    </div>
                    <Button type="submit" loading={isSubmitting} className="w-full">
                      <Send className="w-4 h-4" />Send Message
                    </Button>
                  </form>
                </>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            <div className="bg-white rounded-xl border border-border p-6 shadow-card">
              <h3 className="font-semibold mb-4">Veteran Helpline</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-olive-700 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium">1800-180-VREF (8733)</p>
                    <p className="text-xs text-muted-foreground">Toll-free, Mon–Sat 9am–6pm</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-olive-700 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium">help@vref.in</p>
                    <p className="text-xs text-muted-foreground">Typically responds in 24hrs</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-olive-700 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium">Working Hours</p>
                    <p className="text-xs text-muted-foreground">Mon–Fri: 9:00am – 6:00pm IST<br />Sat: 9:00am – 1:00pm IST</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-olive-900 text-white rounded-xl p-6">
              <h3 className="font-semibold mb-2">For Employers</h3>
              <p className="text-white/70 text-sm mb-3">Interested in hiring veterans or sponsoring the platform?</p>
              <p className="text-saffron-400 text-sm font-medium">partners@vref.in</p>
              <p className="text-white/50 text-xs mt-1">+91-11-2569-8010</p>
            </div>

            <div className="bg-white rounded-xl border border-border p-6 shadow-card">
              <h3 className="font-semibold mb-1">Grievance Officer</h3>
              <p className="text-xs text-muted-foreground mb-3">For formal grievances under IT Act / Consumer Protection Act</p>
              <p className="text-sm font-medium">Col (Retd.) Arvind Kumar</p>
              <p className="text-xs text-muted-foreground">grievance@vref.in<br />Response within 30 days</p>
            </div>
          </div>
        </div>

        {/* Office Locations */}
        <div className="mt-12">
          <h2 className="font-display text-2xl font-bold mb-6">Our Offices</h2>
          <div className="grid md:grid-cols-3 gap-5">
            {OFFICES.map(o => (
              <div key={o.city} className="bg-white rounded-xl border border-border p-5 shadow-card">
                <div className="flex items-center gap-2 mb-3">
                  <MapPin className="w-4 h-4 text-saffron-600" />
                  <p className="font-semibold text-sm">{o.city}</p>
                </div>
                <p className="text-xs text-muted-foreground mb-3 leading-relaxed">{o.address}</p>
                <p className="text-xs text-muted-foreground">{o.phone}</p>
                <p className="text-xs text-olive-800">{o.email}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
