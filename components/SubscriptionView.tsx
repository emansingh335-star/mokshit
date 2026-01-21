
import React, { useState, useEffect } from 'react';

type PaymentMethod = 'CARD' | 'UPI' | 'PAYPAL';
type PlanTier = 'STANDARD' | 'PROFESSIONAL' | 'PRIME';

interface PlanConfig {
  id: PlanTier;
  name: string;
  price: string;
  description: string;
  features: string[];
  colorClass: string;
  badge?: string;
}

interface SubscriptionViewProps {
  onPaymentSuccess: (tier: PlanTier) => void;
}

const SubscriptionView: React.FC<SubscriptionViewProps> = ({ onPaymentSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [success, setSuccess] = useState(false);
  const [method, setMethod] = useState<PaymentMethod>('UPI');
  const [selectedPlan, setSelectedPlan] = useState<PlanTier>('PROFESSIONAL');

  const steps = [
    "Initializing Secure Neural Link...",
    "Encrypting Transaction Payload...",
    "Routing via Global Payment Clusters...",
    "Finalizing Architectural Handshake..."
  ];

  useEffect(() => {
    let interval: any;
    if (loading) {
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
      }, 1200);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const plans: PlanConfig[] = [
    {
      id: 'STANDARD',
      name: 'Standard',
      price: '₹999',
      description: 'Foundational tech intelligence for solo developers.',
      colorClass: 'border-blue-500/30 text-blue-500',
      features: [
        '5 Blueprints per month',
        'Standard Tech Feed access',
        'Basic Trend Radar',
        'Email Support'
      ]
    },
    {
      id: 'PROFESSIONAL',
      name: 'Professional',
      price: '₹1,999',
      badge: 'Best Value',
      description: 'Advanced analysis for architects and lead engineers.',
      colorClass: 'border-purple-500/50 text-purple-500 shadow-purple-500/10',
      features: [
        'Unlimited Blueprints',
        'Priority Synthesis speed',
        'Advanced Grounding access',
        'Early Benchmarks access'
      ]
    },
    {
      id: 'PRIME',
      name: 'Nexus Prime',
      price: '₹3,999',
      badge: 'Elite Access',
      description: 'Total sovereignty over the NexusTech engine.',
      colorClass: 'border-amber-500/50 text-amber-500 shadow-amber-500/20',
      features: [
        'Dedicated Compute Node',
        'Custom Grounding Queries',
        'Predictive Velocity Metrics',
        '1-on-1 Architect Consulting'
      ]
    }
  ];

  const handleSubscribe = () => {
    setLoading(true);
    setLoadingStep(0);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      setTimeout(() => {
        onPaymentSuccess(selectedPlan);
      }, 3000);
    }, 5000);
  };

  const activePlanData = plans.find(p => p.id === selectedPlan)!;

  if (success) {
    return (
      <div className="max-w-4xl mx-auto py-20 px-4 text-center animate-in fade-in zoom-in duration-500">
        <div className="relative">
          <div className="absolute inset-0 flex items-center justify-center -z-10">
            <div className="w-64 h-64 bg-emerald-500/20 rounded-full animate-ping"></div>
          </div>
          <div className="w-24 h-24 bg-gradient-to-tr from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-emerald-500/40 transform rotate-12">
            <span className="text-4xl">✨</span>
          </div>
        </div>
        <h1 className="text-5xl font-black text-gray-900 dark:text-white mb-4 tracking-tighter">Transaction Verified.</h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 mb-10 max-w-2xl mx-auto font-medium">
          Intelligence given. Access received. Your identity has been upgraded to <span className="text-brand-600 dark:text-brand-400 font-bold underline decoration-brand-500/30">{activePlanData.name}</span>.
        </p>
        <div className="bg-white dark:bg-white/5 p-8 rounded-[40px] border border-emerald-500/20 inline-block shadow-lg">
          <p className="text-sm font-black text-emerald-500 uppercase tracking-[0.3em] mb-2">Neural Status: UPLINKED</p>
          <div className="h-1 w-full bg-gray-100 dark:bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 animate-[loading-bar_3s_linear]"></div>
          </div>
          <p className="text-[10px] text-gray-400 mt-4 uppercase font-bold tracking-widest">Redirecting to Neural Hub...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 animate-in fade-in duration-700">
      <div className="text-center mb-16">
        <h2 className="text-sm font-black text-brand-500 dark:text-brand-400 uppercase tracking-[0.4em] mb-4">Choose Your Protocol</h2>
        <h1 className="text-6xl font-black text-gray-900 dark:text-white tracking-tighter mb-6">
          Scalable <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-500 to-amber-600">Intelligence.</span>
        </h1>
        <p className="text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto font-medium">
          Localized tiers for the Indian tech ecosystem. Select the bandwidth that matches your project velocity.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
        {plans.map((plan) => (
          <div
            key={plan.id}
            onClick={() => setSelectedPlan(plan.id)}
            className={`relative glass p-8 rounded-[40px] border-2 transition-all cursor-pointer group flex flex-col ${
              selectedPlan === plan.id 
                ? `${plan.colorClass} ring-4 ring-opacity-20 bg-white dark:bg-white/[0.05] scale-105 z-10` 
                : 'border-gray-200 dark:border-white/10 opacity-70 hover:opacity-100'
            }`}
          >
            {plan.badge && (
              <span className={`absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-white ${
                plan.id === 'PRIME' ? 'bg-amber-500 shadow-lg shadow-amber-500/40' : 'bg-purple-600'
              }`}>
                {plan.badge}
              </span>
            )}
            
            <div className="mb-6">
              <h3 className="text-xl font-black mb-1 text-gray-900 dark:text-white uppercase tracking-tight">{plan.name}</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{plan.description}</p>
            </div>

            <div className="flex items-baseline gap-1 mb-8">
              <span className="text-5xl font-black text-gray-900 dark:text-white tracking-tighter">{plan.price}</span>
              <span className="text-gray-400 font-bold text-sm uppercase">/month</span>
            </div>

            <ul className="space-y-4 mb-8 flex-1">
              {plan.features.map((feature, i) => (
                <li key={i} className="flex items-start gap-3 text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-tight">
                  <span className={selectedPlan === plan.id ? 'text-current' : 'text-gray-300'}>✔</span>
                  {feature}
                </li>
              ))}
            </ul>

            <div className={`w-full py-4 rounded-2xl text-center font-black text-xs uppercase tracking-widest transition-all ${
              selectedPlan === plan.id 
                ? 'bg-current text-white shadow-xl shadow-brand-500/20' 
                : 'bg-gray-100 dark:bg-white/5 text-gray-500'
            }`}>
              {selectedPlan === plan.id ? 'Selected Tier' : 'Select Plan'}
            </div>
          </div>
        ))}
      </div>

      <div className="max-w-2xl mx-auto">
        <div className="glass p-10 rounded-[40px] border border-gray-200 dark:border-white/10 shadow-2xl relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
            <div className="w-full md:w-1/2">
              <p className="text-[10px] font-black text-gray-400 dark:text-gray-600 uppercase tracking-widest mb-4">Payment Protocol</p>
              <div className="grid grid-cols-3 gap-3 mb-8">
                {(['UPI', 'CARD', 'PAYPAL'] as PaymentMethod[]).map((pm) => (
                  <button 
                    key={pm}
                    disabled={loading}
                    onClick={() => setMethod(pm)}
                    className={`py-4 rounded-2xl border transition-all flex flex-col items-center gap-1 ${
                      method === pm 
                        ? 'bg-brand-600/10 border-brand-500 text-brand-600 dark:text-brand-400 shadow-inner' 
                        : 'border-gray-200 dark:border-white/10 text-gray-400 hover:border-brand-300'
                    }`}
                  >
                    <span className="text-2xl">{pm === 'UPI' ? '📱' : pm === 'CARD' ? '💳' : '🅿️'}</span>
                    <span className="text-[9px] font-black tracking-widest">{pm}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="w-full md:w-1/2 flex flex-col items-center">
              <div className="text-center mb-6">
                <p className="text-xs font-bold text-gray-500 uppercase mb-1 tracking-widest">Total Energy Exchange</p>
                <p className="text-4xl font-black text-gray-900 dark:text-white tracking-tighter">{activePlanData.price}</p>
              </div>

              <button
                onClick={handleSubscribe}
                disabled={loading}
                className="w-full bg-gradient-to-r from-brand-600 to-amber-600 hover:from-brand-500 hover:to-amber-500 text-white py-5 rounded-3xl font-black text-lg transition-all shadow-xl shadow-brand-500/30 active:scale-95 flex flex-col items-center justify-center gap-1 overflow-hidden"
              >
                {loading ? (
                  <div className="flex flex-col items-center gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span className="text-xs uppercase tracking-widest">Processing</span>
                    </div>
                    <span className="text-[9px] opacity-70 animate-pulse text-center leading-none max-w-[150px]">
                      {steps[loadingStep]}
                    </span>
                  </div>
                ) : (
                  <>
                    <span className="uppercase tracking-tighter">Give Energy & Access {activePlanData.name}</span>
                    <span className="text-[10px] opacity-70 font-bold uppercase tracking-widest">Verified by Nexus Core</span>
                  </>
                )}
              </button>
              <p className="mt-4 text-[9px] text-gray-400 font-bold uppercase tracking-widest text-center flex items-center gap-2">
                <span className="text-emerald-500">🛡️</span> Secure Neural Bridge Active
              </p>
            </div>
          </div>
          
          {loading && (
             <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-100 dark:bg-white/5">
                <div className="h-full bg-brand-500 transition-all duration-[5000ms] w-full origin-left"></div>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SubscriptionView;
