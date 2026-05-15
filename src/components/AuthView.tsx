import React, { useState } from 'react';
import { auth } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { motion } from 'motion/react';
import { ArrowRight, Loader2 } from 'lucide-react';

export default function AuthView() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-paper text-ink max-w-md mx-auto relative overflow-hidden border-x-4 border-ink">
      <header className="px-6 pt-20 pb-10">
        <h1 className="text-4xl font-serif italic font-light leading-none tracking-tight">Kashta-Kala</h1>
        <p className="text-[10px] text-rust font-bold uppercase tracking-[0.3em] mt-2">Authentication Gateway</p>
      </header>

      <main className="flex-1 px-6 pb-24">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="bg-sage p-6 border-2 border-ink space-y-6"
        >
          <div className="flex justify-between items-center border-b border-ink/20 pb-4">
            <h2 className="text-2xl font-serif italic">{isLogin ? 'Sign In' : 'Create Account'}</h2>
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-40 leading-none">
              {isLogin ? 'Access 01' : 'Register 02'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-ink/50 block mb-2">Email Address</label>
              <input 
                type="email" 
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="[ ENTER EMAIL ]"
                className="w-full text-xl font-serif italic bg-transparent border-b-2 border-ink focus:border-rust focus:ring-0 placeholder:text-ink/20 shadow-none outline-none py-2 transition-colors"
                required
              />
            </div>
            
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-ink/50 block mb-2">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="[ ENTER PASSWORD ]"
                className="w-full text-xl font-serif italic bg-transparent border-b-2 border-ink focus:border-rust focus:ring-0 placeholder:text-ink/20 shadow-none outline-none py-2 transition-colors"
                required
              />
            </div>

            {error && (
              <div className="bg-rust/10 border border-rust text-rust text-xs p-3 font-mono">
                [ERROR]: {error}
              </div>
            )}

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-rust text-white font-bold py-5 border-2 border-ink flex items-center justify-center gap-3 hover:bg-ink transition-colors uppercase tracking-[0.3em] text-[10px] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}
              {isLogin ? 'Authenticate Session' : 'Initialize Profile'}
            </button>
          </form>

          <div className="pt-6 border-t border-ink/20 text-center">
            <button 
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError(null);
              }}
              className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink/60 hover:text-rust transition-colors"
            >
              {isLogin ? 'Establish new identity _' : 'Access existing identity _'}
            </button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
