import { useEffect, useState } from 'react';

type HealthResponse = { ok: boolean };

export default function App() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'ok' | 'error'>(
    'idle'
  );

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        setStatus('loading');
        const res = await fetch('/api/health');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as HealthResponse;
        if (!cancelled && data.ok) setStatus('ok');
        if (!cancelled && !data.ok) setStatus('error');
      } catch {
        if (!cancelled) setStatus('error');
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main style={{ padding: 24, fontFamily: 'system-ui, sans-serif' }}>
      <h1>TALP - Integração</h1>
      <p>
        Status do backend:{" "}
        {status === 'idle'
          ? '—'
          : status === 'loading'
            ? 'carregando...'
            : status === 'ok'
              ? 'OK'
              : 'ERRO'}
      </p>
    </main>
  );
}

